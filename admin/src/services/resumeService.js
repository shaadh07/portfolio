
import { supabase } from '../lib/supabase'

const BUCKET = 'resume'
const MAX_SIZE = 5 * 1024 * 1024

export async function getResume() {
  const { data, error } = await supabase
    .from('resume')
    .select('*')
    .eq('id', 1)
    .maybeSingle()

  if (error) throw error

  return data
}

export async function uploadResume(file) {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('Select a PDF file.')
  }

  if (!file.size || file.size > MAX_SIZE) {
    throw new Error('PDF must be between 1 byte and 5 MB.')
  }

  const previous = await getResume()
  const path = `${crypto.randomUUID()}.pdf`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      contentType: 'application/pdf',
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) throw uploadError

  const { data: publicFile } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path)

  const { data, error } = await supabase
    .from('resume')
    .upsert({
      id: 1,
      file_name: file.name,
      file_url: publicFile.publicUrl,
      storage_path: path,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    // Check the active record before cleaning up an upload.
    try {
      const current = await getResume()

      if (current?.storage_path !== path) {
        await supabase.storage
          .from(BUCKET)
          .remove([path])
      }
    } catch (cleanupError) {
      console.warn('Cleanup deferred:', cleanupError)
    }

    throw error
  }

  if (previous?.storage_path) {
    const { error: cleanupError } = await supabase.storage
      .from(BUCKET)
      .remove([previous.storage_path])

    if (cleanupError) {
      console.warn('Old resume cleanup failed:', cleanupError)
    }
  }

  return data
}
