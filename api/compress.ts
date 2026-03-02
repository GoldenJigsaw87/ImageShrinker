import sharp from "sharp"

export const runtime = "nodejs"

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
}

export async function POST(req: Request) {
  try {
    const form = await req.formData()

    const file = form.get("image")
    const widthParam = form.get("width")
    const qualityParam = form.get("quality")
    const typeParam = form.get("imageType")

    if (!file || !(file instanceof File)) {
      return new Response(JSON.stringify({ error: "Missing file input" }), {
        status: 400,
        headers
      })
    }

    const width = widthParam ? Math.floor(Number(widthParam)) : null
    const quality = clamp(Number(qualityParam) || 75, 1, 100)
    const imageType = (typeParam as string) || "jpeg"

    const inputBuffer = Buffer.from(await file.arrayBuffer())

    let transformer = sharp(inputBuffer).rotate()

    if (width) {
      transformer = transformer.resize({ width })
    }

    let outputBuffer: Buffer
    let contentType = "image/jpeg"

    switch (imageType) {
      case "png":
        outputBuffer = await transformer.png({ quality }).toBuffer()
        contentType = "image/png"
        break

      case "webp":
        outputBuffer = await transformer.webp({ quality }).toBuffer()
        contentType = "image/webp"
        break

      default:
        outputBuffer = await transformer.jpeg({ quality }).toBuffer()
        contentType = "image/jpeg"
    }

    return new Response(outputBuffer as any, {
      headers: {
        ...headers,
        "Content-Type": contentType
      }
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: "Compression failed" }), {
      status: 500,
      headers
    })
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}