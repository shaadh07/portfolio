
import { supabase } from '../lib/supabase'
import {
  getAnalytics,
  summarizeAnalytics,
} from './analyticsService'

export async function getDashboardStats() {
  const [
    totalResult,
    publishedResult,
    draftResult,
    featuredResult,
  ] = await Promise.all([
    supabase
      .from('projects')
      .select('id', {
        count: 'exact',
        head: true,
      }),

    supabase
      .from('projects')
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('is_published', true),

    supabase
      .from('projects')
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('is_published', false),

    supabase
      .from('projects')
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('is_published', true)
      .eq('is_featured', true),
  ])

  const results = [
    totalResult,
    publishedResult,
    draftResult,
    featuredResult,
  ]

  const failedResult = results.find(
    (result) => result.error
  )

  if (failedResult) {
    throw failedResult.error
  }

  const analytics = summarizeAnalytics(
    await getAnalytics(30),
    30
  )

  return {
    totalProjects: totalResult.count,
    publishedProjects: publishedResult.count,
    draftProjects: draftResult.count,
    featuredProjects: featuredResult.count,
    totalCertificates: analytics.totalCertificates,
    totalVisitors: analytics.uniqueVisitors,
  }
}



export async function getRecentProjects(limit = 5) {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      id,
      title,
      slug,
      subtitle,
      project_type,
      cover_image_url,
      is_published,
      is_featured,
      updated_at
    `)
    .order('updated_at', {
      ascending: false,
    })
    .order('id', {
      ascending: true,
    })
    .limit(limit)

  if (error) {
    throw error
  }

  return data ?? []
}

