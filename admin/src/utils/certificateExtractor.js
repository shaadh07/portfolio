/* ========================================
   CERTIFICATE EXTRACTION ENGINE
======================================== */

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_PAGES = 3

const EMPTY_FIELDS = {
  title: '',
  issuer: '',
  recipient_name: '',
  issued_date: '',
  expiry_date: '',
  credential_id: '',
  credential_url: '',
  course_duration: '',
  completion_period: '',
  grade: '',
  score: '',
}

/* ========================================
   TEXT UTILITIES
======================================== */

function clean(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
}

function getLines(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map(clean)
    .filter(Boolean)
}

function getLabeledValue(lines, pattern) {
  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(pattern)

    if (!match) continue

    return clean(
      match[1] || lines[index + 1] || ''
    )
  }

  return ''
}

/* ========================================
   DATE DETECTION
======================================== */

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]

function getMonthNumber(name) {
  const value = name.toLowerCase().slice(0, 3)

  const index = MONTHS.findIndex(
    (month) => month.startsWith(value)
  )

  return index === -1 ? 0 : index + 1
}

function createDate(year, month, day) {
  year = Number(year)
  month = Number(month)
  day = Number(day)

  if (
    year < 1900 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return ''
  }

  const date = new Date(
    Date.UTC(year, month - 1, day)
  )

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return ''
  }

  return date.toISOString().slice(0, 10)
}

function parseDate(value) {
  const text = clean(value)

  let match = text.match(
    /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/
  )

  if (match) {
    return createDate(
      match[1],
      match[2],
      match[3]
    )
  }

  /* Example: March 30, 2025 */

  match = text.match(
    /\b([A-Za-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/i
  )

  if (match) {
    return createDate(
      match[3],
      getMonthNumber(match[1]),
      match[2]
    )
  }

  /* Example: 30 March 2025 */

  match = text.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?[\s-]+([A-Za-z]{3,9})[\s,-]+(\d{4})\b/i
  )

  if (match) {
    return createDate(
      match[3],
      getMonthNumber(match[2]),
      match[1]
    )
  }

  /* Numeric dates: avoid ambiguous day/month order */

  match = text.match(
    /\b(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})\b/
  )

  if (match) {
    const first = Number(match[1])
    const second = Number(match[2])

    if (first > 12) {
      return createDate(
        match[3],
        second,
        first
      )
    }

    if (second > 12) {
      return createDate(
        match[3],
        first,
        second
      )
    }
  }

  return ''
}

/* ========================================
   ISSUER DETECTION
======================================== */

function detectIssuer(lines, text) {
  const labeled = getLabeledValue(
    lines,
    /^(?:issuer|issued by|awarded by|issued from)\s*[:\-]?\s*(.*)$/i
  )

  if (labeled) return labeled

  if (/\bCipher\s*Schools\b/i.test(text)) {
    return 'CipherSchools'
  }

  if (/\bIBM\b/i.test(text)) {
    return 'IBM'
  }

  if (/\bNPTEL(?:\b|\d)/i.test(text)) {
    return 'NPTEL'
  }

  if (/\bCoursera\b/i.test(text)) {
    return 'Coursera'
  }

  if (/\bUdemy\b/i.test(text)) {
    return 'Udemy'
  }

  if (/\bInfosys Springboard\b/i.test(text)) {
    return 'Infosys Springboard'
  }

  if (/\bHackerRank\b/i.test(text)) {
    return 'HackerRank'
  }

  return ''
}

/* ========================================
   RECIPIENT DETECTION
======================================== */

function detectRecipient(lines) {
  const labeled = getLabeledValue(
    lines,
    /^(?:recipient(?: name)?|student name|candidate name|name of candidate)\s*[:\-]?\s*(.*)$/i
  )

  if (labeled) return labeled

  const awarded = getLabeledValue(
    lines,
    /^(?:this is to certify that|presented to|awarded to|certifies that)\s*[:\-]?\s*(.*)$/i
  )

  if (awarded) {
    return clean(
      awarded.split(
        /\b(?:has successfully|for completing|for successfully)\b/i
      )[0]
    )
  }

  const completionIndex = lines.findIndex(
    (line) => /^has successfully completed/i.test(line)
  )

  if (completionIndex > 0) {
    return lines[completionIndex - 1]
  }

  return ''
}

/* ========================================
   CERTIFICATE TITLE DETECTION
======================================== */

function detectTitle(lines) {
  const labeled = getLabeledValue(
    lines,
    /^(?:certificate title|course title|course name|program title|programme title)\s*[:\-]?\s*(.*)$/i
  )

  if (labeled) return labeled

  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(
      /\b(?:successfully\s+)?completed(?:\s+training\s+in|\s+the\s+course)?\s*(.*)$/i
    )

    if (!match) continue

    let title = clean(
      match[1] || lines[index + 1] || ''
    )

    title = title
      .split(
        /\s+(?:from|authorized by|offered by|offered through|during the period of)\s+/i
      )[0]
      .trim()

    if (title.length >= 3) {
      return title
    }
  }

  return ''
}

/* ========================================
   CREDENTIAL URL DETECTION
======================================== */

function detectCredentialUrl(text, links = []) {
  const textUrls =
    text.match(/https?:\/\/[^\s<>"]+/gi) || []

  const candidates = [
    ...links,
    ...textUrls,
  ]

  for (const candidate of candidates) {
    try {
      const url = new URL(
        candidate.replace(/[.,;)]+$/, '')
      )

      if (
        !['http:', 'https:'].includes(url.protocol) ||
        url.username ||
        url.password
      ) {
        continue
      }

      if (
        /verify|verification|credential|certificate|validate/i
          .test(url.href)
      ) {
        return url.href
      }
    } catch {
      // Ignore invalid URLs.
    }
  }

  return ''
}

/* ========================================
   STRUCTURED FIELD EXTRACTION
======================================== */

export function extractCertificateFields(
  text,
  links = []
) {
  const lines = getLines(text)
  const combinedText = lines.join('\n')

  const fields = {
    ...EMPTY_FIELDS,
  }

  fields.title = detectTitle(lines)
  fields.issuer = detectIssuer(lines, combinedText)
  fields.recipient_name = detectRecipient(lines)

  /* Issue Date */

  const issueDate = getLabeledValue(
    lines,
    /^(?:issue date|issued on|date of issue|completion date|awarded on)\s*[:\-]?\s*(.*)$/i
  )

  fields.issued_date = parseDate(issueDate)

  if (!fields.issued_date) {
    for (const line of lines) {
      if (
        line.length > 35 ||
        /\b(?:expiry|expiration|valid until|expires)\b/i.test(line)
      ) {
        continue
      }

      const detectedDate = parseDate(line)

      if (detectedDate) {
        fields.issued_date = detectedDate
        break
      }
    }
  }

  /* Expiry Date */

  fields.expiry_date = parseDate(
    getLabeledValue(
      lines,
      /^(?:expiry date|expiration date|valid until|expires on)\s*[:\-]?\s*(.*)$/i
    )
  )

  /* Credential ID */

  const credentialMatch = combinedText.match(
    /(?:credential|certificate|certification|verification)\s*(?:id|number|no\.?|code)\s*[:#\-]?\s*([A-Z0-9][A-Z0-9\-_/]{3,})/i
  )

  fields.credential_id = credentialMatch?.[1] || ''

  /* Verification URL */

  fields.credential_url = detectCredentialUrl(
    combinedText,
    links
  )

  /* Course Duration */

  const durationMatch = combinedText.match(
    /\b(\d+(?:\.\d+)?)\s*[- ]?\s*(hours?|days?|weeks?|months?)\b/i
  )

  fields.course_duration = durationMatch
    ? clean(durationMatch[0])
    : ''

  /* Completion Period */

  const periodMatch = combinedText.match(
    /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*[-–]\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b/i
  )

  const alternatePeriod = combinedText.match(
    /during the period of\s+([A-Za-z]+[- ]+\d{4})/i
  )

  fields.completion_period =
    periodMatch?.[0] ||
    alternatePeriod?.[1] ||
    ''

  /* Grade */

  fields.grade = getLabeledValue(
    lines,
    /^(?:grade|final grade)\s*[:\-]\s*(.*)$/i
  )

  /* Score */

  fields.score = getLabeledValue(
    lines,
    /^(?:score|total score|final score|marks|total marks)\s*[:\-]\s*(.*)$/i
  )

  return fields
}

/* ========================================
   PDF TEXT EXTRACTION
======================================== */

async function extractPageText(page) {
  const content = await page.getTextContent()

  const rows = []

  for (const item of content.items) {
    if (
      typeof item.str !== 'string' ||
      !item.transform
    ) {
      continue
    }

    const text = item.str

    if (!text.trim()) continue

    const x = item.transform[4]
    const y = item.transform[5]

    const height =
      Math.abs(item.transform[3]) || 10

    let row = rows.find(
      (current) =>
        Math.abs(current.y - y) <= 3
    )

    if (!row) {
      row = {
        y,
        items: [],
      }

      rows.push(row)
    }

    row.items.push({
      x,
      text,
      width: item.width || 0,
      height,
    })
  }

  rows.sort(
    (first, second) => second.y - first.y
  )

  return rows
    .map((row) => {
      row.items.sort(
        (first, second) => first.x - second.x
      )

      let line = ''
      let previous = null

      for (const item of row.items) {
        if (previous) {
          const gap =
            item.x -
            (previous.x + previous.width)

          if (
            gap > Math.max(
              1,
              item.height * 0.18
            ) &&
            !line.endsWith(' ')
          ) {
            line += ' '
          }
        }

        line += item.text
        previous = item
      }

      return clean(line)
    })
    .filter(Boolean)
    .join('\n')
}

/* ========================================
   RENDER PDF PAGE
======================================== */

async function renderPage(page) {
  const originalViewport =
    page.getViewport({ scale: 1 })

  const scale = Math.min(
    2.5,
    2200 /
      Math.max(
        originalViewport.width,
        originalViewport.height
      )
  )

  const viewport = page.getViewport({
    scale,
  })

  const canvas = document.createElement('canvas')

  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)

  const context = canvas.getContext('2d', {
    alpha: false,
  })

  if (!context) {
    throw new Error(
      'Unable to render certificate preview.'
    )
  }

  await page.render({
    canvas,
    canvasContext: context,
    viewport,
  }).promise

  return canvas
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/png')
  })
}

/* ========================================
   MERGE DETECTED FIELDS
======================================== */

function mergeFields(primary, fallback) {
  const merged = {
    ...primary,
  }

  for (const key of Object.keys(EMPTY_FIELDS)) {
    if (!merged[key] && fallback[key]) {
      merged[key] = fallback[key]
    }
  }

  return merged
}

/* ========================================
   MAIN EXTRACTION FUNCTION
======================================== */

export async function extractCertificate(
  file,
  onProgress = () => {}
) {
  if (!file || file.size === 0) {
    throw new Error(
      'Select a valid certificate PDF.'
    )
  }

  if (
    file.type !== 'application/pdf' &&
    !file.name?.toLowerCase().endsWith('.pdf')
  ) {
    throw new Error(
      'Automatic PDF extraction requires a PDF file.'
    )
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      'Certificate PDF must not exceed 5 MB.'
    )
  }

  let loadingTask = null
  let ocrWorker = null

  const warnings = []

  try {
    onProgress({
      stage: 'loading',
      message: 'Opening certificate...',
      progress: 5,
    })

    /* Load PDF.js only when required */

    const [
      pdfjs,
      workerModule,
    ] = await Promise.all([
      import('pdfjs-dist'),
      import(
        'pdfjs-dist/build/pdf.worker.min.mjs?url'
      ),
    ])

    pdfjs.GlobalWorkerOptions.workerSrc =
      workerModule.default

    const buffer = await file.arrayBuffer()

    loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
    })

    const pdf = await loadingTask.promise

    const pageCount = Math.min(
      pdf.numPages,
      MAX_PAGES
    )

    if (pdf.numPages > MAX_PAGES) {
      warnings.push(
        'Only the first three pages were analyzed.'
      )
    }

    const pageTexts = []
    const links = []

    let previewBlob = null
    let usedOcr = false

    /* Extract embedded text */

    for (
      let pageNumber = 1;
      pageNumber <= pageCount;
      pageNumber++
    ) {
      onProgress({
        stage: 'extracting',
        message: `Reading page ${pageNumber}...`,
        progress:
          10 +
          Math.round(
            (pageNumber / pageCount) * 30
          ),
      })

      const page = await pdf.getPage(pageNumber)

      const text = await extractPageText(page)

      pageTexts.push(text)

      const annotations = await page
        .getAnnotations()
        .catch(() => [])

      for (const annotation of annotations) {
        if (annotation.url) {
          links.push(annotation.url)
        }
      }

      if (pageNumber === 1) {
        try {
          const canvas = await renderPage(page)

          previewBlob = await canvasToBlob(canvas)

          canvas.width = 0
          canvas.height = 0
        } catch {
          warnings.push(
            'Certificate preview could not be generated.'
          )
        }
      }
    }

    let rawText = pageTexts.join('\n\n')

    let fields = extractCertificateFields(
      rawText,
      links
    )

    const hasReadableText =
      rawText.replace(/\s/g, '').length >= 40

    /* OCR fallback */

    const requiresOcr =
      !hasReadableText ||
      !fields.title ||
      !fields.issuer ||
      !fields.recipient_name ||
      pageTexts.some(
        (text) =>
          text.replace(/\s/g, '').length < 40
      )

    if (requiresOcr) {
      try {
        onProgress({
          stage: 'ocr',
          message: 'Preparing text recognition...',
          progress: 45,
        })

        const {
          createWorker,
        } = await import('tesseract.js')

        ocrWorker = await createWorker(
          'eng',
          1
        )

        const ocrTexts = []

        for (
          let pageNumber = 1;
          pageNumber <= pageCount;
          pageNumber++
        ) {
          onProgress({
            stage: 'ocr',
            message: `Recognizing page ${pageNumber}...`,
            progress:
              45 +
              Math.round(
                ((pageNumber - 1) / pageCount) * 45
              ),
          })

          const page = await pdf.getPage(pageNumber)

          const canvas = await renderPage(page)

          try {
            const result =
              await ocrWorker.recognize(canvas)

            ocrTexts.push(
              result.data.text || ''
            )
          } finally {
            canvas.width = 0
            canvas.height = 0
          }
        }

        const ocrText = ocrTexts.join('\n\n')

        if (ocrText.trim()) {
          usedOcr = true

          const ocrFields =
            extractCertificateFields(
              ocrText,
              links
            )

          fields = mergeFields(
            fields,
            ocrFields
          )

          rawText = [
            rawText,
            ocrText,
          ]
            .filter(Boolean)
            .join('\n\n')
        }

      } catch (error) {
        console.warn(
          'Certificate OCR failed:',
          error
        )

        warnings.push(
          'OCR could not complete. Review the detected fields manually.'
        )
      }
    }

    /* Final Result */

    const detectedFields = Object.keys(
      fields
    ).filter(
      (key) => Boolean(fields[key])
    )

    if (detectedFields.length === 0) {
      warnings.push(
        'No structured certificate details were detected.'
      )
    }

    onProgress({
      stage: 'complete',
      message: 'Certificate analysis completed.',
      progress: 100,
    })

    return {
      fields,
      rawText,
      previewBlob,
      warnings,

      source: usedOcr
        ? hasReadableText
          ? 'mixed'
          : 'ocr'
        : hasReadableText
          ? 'pdf-text'
          : 'none',

      pageCount: pdf.numPages,

      analyzedPages: pageCount,

      detectedCount: detectedFields.length,
    }

  } finally {
    if (ocrWorker) {
      await ocrWorker
        .terminate()
        .catch(() => {})
    }

    if (loadingTask) {
      await loadingTask
        .destroy()
        .catch(() => {})
    }
  }
}