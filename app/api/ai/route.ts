import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { mode = 'summarize', subject = 'DSA & Algorithms', content = '' } = body as {
      mode?: 'summarize' | 'quiz' | 'explain'
      subject?: string
      content?: string
    }

    const cleanContent = content.trim()
    if (!cleanContent) {
      return NextResponse.json({ error: 'Please paste notes or enter a topic first.' }, { status: 400 })
    }

    // Optional live OpenAI integration if user sets OPENAI_API_KEY
    if (process.env.OPENAI_API_KEY) {
      try {
        const promptMap = {
          summarize: `Summarize these ${subject} study notes into 4 concise bullet points with key takeaways:\n\n${cleanContent}`,
          quiz: `Create 3 short practice quiz questions (with answers) based on these ${subject} notes:\n\n${cleanContent}`,
          explain: `Explain this ${subject} concept clearly to a university student with a simple intuition and example:\n\n${cleanContent}`,
        }

        const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [{ role: 'user', content: promptMap[mode] }],
            max_tokens: 450,
          }),
        })
        if (aiRes.ok) {
          const json = await aiRes.json()
          const text = json.choices?.[0]?.message?.content
          if (text) {
            return NextResponse.json({ result: text, provider: 'openai' })
          }
        }
        let apiError = 'OpenAI request failed.'
        try {
          const errorJson = await aiRes.json()
          apiError = errorJson.error?.message || apiError
        } catch {}
        console.warn(`OpenAI unavailable (${aiRes.status}): ${apiError}`)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not reach OpenAI.'
        console.warn(`OpenAI unavailable: ${message}`)
      }
    }

    // Built-in structured academic assistant (works offline/zero-config)
    const sentences = cleanContent
      .split(/[.!?\n]+/)
      .map(s => s.trim())
      .filter(s => s.length > 6)

    const keywords = Array.from(
      new Set(
        cleanContent
          .replace(/[^\w\s-]/g, ' ')
          .split(/\s+/)
          .filter(w => w.length > 4)
      )
    ).slice(0, 5)

    let result = ''
    if (mode === 'summarize') {
      const bullets = (sentences.length > 0 ? sentences.slice(0, 4) : [cleanContent]).map(
        s => `• ${s}`
      )
      result = `Summary (${subject}):\n${bullets.join('\n')}\n\nKey Terms: ${
        keywords.length > 0 ? keywords.join(', ') : subject
      }`
    } else if (mode === 'quiz') {
      const k1 = keywords[0] || subject
      const k2 = keywords[1] || 'core trade-offs'
      const k3 = sentences[0] || cleanContent
      result = `Practice Quiz (${subject}):\n\n1. Define "${k1}" and explain why it matters in ${subject}.\n   Answer: Focus on how ${k1} optimizes correctness, structure, or performance.\n\n2. Compare ${k1} with ${k2} in a practical scenario.\n   Answer: Identify time/space or consistency trade-offs between both approaches.\n\n3. True/False Check: "${k3}"\n   Answer: Review your lecture notes to verify the exact boundary conditions.`
    } else {
      result = `Clear Explanation (${subject}):\n\nCore Idea:\n${cleanContent}\n\nHow to think about it:\n1. Start with the fundamental problem ${subject} is solving here.\n2. Connect key terms (${
        keywords.join(', ') || subject
      }) step-by-step.\n3. Test yourself by writing a 2-sentence example from memory and reviewing it via Spaced Repetition.`
    }

    return NextResponse.json({ result, provider: 'studytrack-assistant' })
  } catch {
    return NextResponse.json({ error: 'AI assistant failed to process request.' }, { status: 400 })
  }
}
