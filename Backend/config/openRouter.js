const groqUrl = "https://api.groq.com/openai/v1/chat/completions";

export const generateResponse = async (prompt) => {
  try {
    const res = await fetch(groqUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [
          {
            role: "system",
            content:
              "Return ONLY valid JSON with keys message and code. Keep HTML, CSS, and JS concise and complete.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        reasoning_effort: "low",
        temperature: 0.3,
        max_tokens: 5500,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error("Groq API error: " + err);
    }

    const data = await res.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.log("error from generateResponse", error);
  }
};
