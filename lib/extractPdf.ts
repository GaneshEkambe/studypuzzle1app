export async function extractTextFromPdf(arrayBuffer: ArrayBuffer): Promise<string> {
  const PDFParser = (await import("pdf2json")).default
  const buffer = Buffer.from(arrayBuffer)

  return new Promise((resolve, reject) => {
    const parser = new PDFParser()

    parser.on("pdfParser_dataError", (err: { parserError: Error }) => {
      reject(new Error(`PDF parse error: ${err.parserError?.message ?? "Unknown error"}`))
    })

    parser.on("pdfParser_dataReady", (pdfData: { Pages?: { Texts?: { R?: { T?: string }[] }[] }[] }) => {
      try {
        const pages = pdfData?.Pages ?? []
        const text = pages
          .flatMap((page) => page?.Texts ?? [])
          .flatMap((textObj) => textObj?.R ?? [])
          .map((r) => decodeURIComponent(r?.T ?? ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim()

        if (!text) {
          reject(new Error("No text found in the PDF. It may be image-based."))
        } else {
          resolve(text)
        }
      } catch (e) {
        reject(e)
      }
    })

    parser.parseBuffer(buffer)
  })
}
