function stripCodeFences(content = "") {
  return content.replace(/```html?/gi, "").replace(/```/g, "").trim();
}

function stripUnsafeTags(content = "") {
  return content
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .trim();
}

function getPlainText(html = "") {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function getWordCount(html = "") {
  return getPlainText(html).split(" ").filter(Boolean).length;
}

function sanitizeTitle(title = "") {
  return title
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeArticleHtml(content, fallbackTitle, fallbackDescription) {
  let html = stripUnsafeTags(stripCodeFences(content));

  if (!html) {
    return `<article><h1>${fallbackTitle}</h1><p>${fallbackDescription}</p></article>`;
  }

  if (!/<article[\s>]/i.test(html)) {
    html = `<article>${html}</article>`;
  }

  if (/<h1>.*?<\/h1>/is.test(html)) {
    html = html.replace(/<h1>.*?<\/h1>/is, `<h1>${fallbackTitle}</h1>`);
  } else {
    html = html.replace(/<article>/i, `<article><h1>${fallbackTitle}</h1>`);
  }

  if (!/<p>/i.test(html)) {
    html = html.replace(/<\/h1>/i, `</h1><p>${fallbackDescription}</p>`);
  }

  return html;
}

function hasRequiredStructure(content = "") {
  const requiredPatterns = [
    /<article[\s>]/i,
    /<h1>.*?<\/h1>/is,
    /<h2>\s*Breaking News Details\s*<\/h2>/i,
    /<h2>\s*Kya Hua Tha \(Full Story\)\s*<\/h2>/i,
    /<h2>\s*Key Highlights\s*<\/h2>/i,
    /<h2>\s*Iska Impact Kya Hoga\s*<\/h2>/i,
    /<h2>\s*Ready to Grow\?\s*<\/h2>/i,
    /<h2>\s*Conclusion\s*<\/h2>/i,
    /Read full news on NDTV/i,
  ];

  return requiredPatterns.every((pattern) => pattern.test(content));
}

function ensureReadyToGrowSection(content = "") {
  if (/<h2>\s*Ready to Grow\?\s*<\/h2>/i.test(content)) {
    return content;
  }

  const section = `
<section>
  <h2>Ready to Grow?</h2>
  <p>Agar aapko real results chahiye, toh aap <a href="https://ezydigital.in/" target="_blank" rel="noopener noreferrer">digital marketing experts</a> se connect kar sakte ho.</p>
  <p>Ya phir aap khud try karna chahte ho toh <a href="https://ai.ezydigital.in/" target="_blank" rel="noopener noreferrer">AI content generator</a> use karo aur apna content automate karo.</p>
  <p>YouTube grow karna hai? <a href="https://ai.ezydigital.in/blog" target="_blank" rel="noopener noreferrer">YouTube growth strategies</a> check karo.</p>
</section>`;

  return content.replace(/<\/article>\s*$/i, `${section}</article>`);
}

function ensureSourceSection(content = "", sourceUrl = "#") {
  const safeSourceUrl = sourceUrl || "#";

  if (/Read full news on NDTV/i.test(content)) {
    return content.replace(
      /<a href="[^"]*"([^>]*)>\s*Read full news on NDTV\s*<\/a>/i,
      `<a href="${safeSourceUrl}" target="_blank" rel="nofollow noopener noreferrer"$1>Read full news on NDTV</a>`
    );
  }

  const sourceSection = `
<section>
  <h2>Source</h2>
  <p>
    <a href="${safeSourceUrl}" target="_blank" rel="nofollow noopener noreferrer">Read full news on NDTV</a>
  </p>
</section>`;

  return content.replace(/<\/article>\s*$/i, `${sourceSection}</article>`);
}

function ensureArticleEndsClean(content = "") {
  return content.replace(/\s+<\/article>/i, "</article>").trim();
}

function expandShortArticleLocally(content, { title, description, category, sourceUrl }) {
  const wordCount = getWordCount(content);

  if (wordCount >= 1000) {
    return content;
  }

  const summary = description || title;
  const categoryLabel = category || "General";
  const localExpansion = `
<section>
  <h2>Aur Kya Samajhna Zaroori Hai</h2>
  <p>${title} wali story ko sirf ek isolated update ki tarah dekhna sahi nahi hoga. Isme jo development saamne aayi hai, uska broader context samajhna bhi zaroori hai, kyunki isi context se reader ko clear picture milti hai ki actual issue kitna bada hai aur iska public discussion par kya asar ho sakta hai.</p>
  <p>${summary} ke basis par yeh bhi samjha ja sakta hai ki ${categoryLabel} category ki aisi stories aksar ek larger pattern ka hissa hoti hain. Isi wajah se experts aur aam readers dono is tarah ki developments ko closely follow karte hain, taaki agle updates aane par poori timeline ko samajhna aasaan ho.</p>
  <p>Practical level par dekhein toh is development ka impact turant bhi dikh sakta hai aur thoda delayed bhi. Kai baar official reaction, investigation update, ya public response baad me aata hai, lekin initial report hi narrative set kar deti hai. Isi liye verified source, context aur clear explanation bahut important ho jata hai.</p>
</section>

<section>
  <h2>Readers Ke Liye Takeaway</h2>
  <p>Reader ke liye sabse important baat yeh hai ki is story ko sirf headline tak limited na rakha jaye. Jab tak official updates, source details aur related context ko saath me nahi dekha jata, tab tak story ka full impact samajhna mushkil rehta hai. Isi wajah se humne is article me context, highlights aur impact ko alag-alag sections me break kiya hai.</p>
  <p>Aane wale samay me agar is case me koi naya official statement, legal action, political reaction, ya ground-level update saamne aata hai, toh woh is story ko aur bhi important bana sakta hai. Isi liye aise developments ko follow karte waqt trusted coverage aur original source dono dekhna best rehta hai.</p>
  <p>Latest update ke liye aap hamare <a href="https://news.ezydigital.in/">latest breaking news</a> section, <a href="https://news.ezydigital.in/categories">news categories</a> page, aur original source ke liye <a href="${sourceUrl}" target="_blank" rel="nofollow noopener noreferrer">Read full news on NDTV</a> bhi check kar sakte hain.</p>
</section>`;

  return content.replace(/<\/article>\s*$/i, `${localExpansion}</article>`);
}

async function callAiChat(apiUrl, apiKey, messages, timeoutMs = 90000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat",
        temperature: 0.72,
        max_tokens: 6500,
        messages,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content || "";
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildExpansionPrompt({ title, description, sourceUrl, category, currentHtml, currentWordCount }) {
  return `Neeche diya gaya article structure sahi hai lekin words kam hain.

TASK:
- Isi article ko expand karo
- Final output 1000 se 1200 words ke beech ho
- Existing HTML structure ko maintain karo
- Same facts aur same source context rakho
- Har section me zyada useful detail add karo
- Output ONLY clean HTML article do

TITLE:
${title}

SUMMARY:
${description || title}

CATEGORY:
${category}

SOURCE_URL:
${sourceUrl}

CURRENT WORD COUNT:
${currentWordCount}

CURRENT HTML:
${currentHtml}`;
}

function buildPrompt({ title, description, sourceUrl, category }) {
  return `Write a detailed SEO optimized Hinglish news article.

TOPIC:
${title}

SUMMARY:
${description || title}

CATEGORY:
${category || "General"}

SOURCE_URL:
${sourceUrl}

STRICT REQUIREMENTS:
- 1000 to 1200 words
- Hinglish only (Hindi in English letters)
- Human readable Indian news tone
- No pure English paragraphs
- No robotic AI tone
- No fake claims
- No date or time generation inside content
- Keyword naturally use karo title, intro aur H2 headings me
- Paragraphs short aur readable hone chahiye
- Output ONLY clean HTML
- No markdown
- No code fence
- No script tag
- No style tag

STRICT HTML STRUCTURE:
<article>
  <h1>Main SEO Title</h1>
  <p>Strong intro with hook and keyword</p>

  <section>
    <h2>Breaking News Details</h2>
    <p>Detailed explanation</p>
    <p>More context</p>
  </section>

  <section>
    <h2>Kya Hua Tha (Full Story)</h2>
    <p>Step by step story</p>
    <p>Important context</p>
  </section>

  <section>
    <h2>Key Highlights</h2>
    <ul>
      <li>Important point</li>
      <li>Important point</li>
      <li>Important point</li>
    </ul>
  </section>

  <section>
    <h2>Iska Impact Kya Hoga</h2>
    <p>Reader-focused impact analysis</p>
    <p>Further implications</p>
  </section>

  <section>
    <h2>Ready to Grow?</h2>
    <p>Agar aapko real results chahiye, toh aap <a href="https://ezydigital.in/" target="_blank" rel="noopener noreferrer">digital marketing experts</a> se connect kar sakte ho.</p>
    <p>Ya phir aap khud try karna chahte ho toh <a href="https://ai.ezydigital.in/" target="_blank" rel="noopener noreferrer">AI content generator</a> use karo aur apna content automate karo.</p>
    <p>YouTube grow karna hai? <a href="https://ai.ezydigital.in/blog" target="_blank" rel="noopener noreferrer">YouTube growth strategies</a> check karo.</p>
  </section>

  <section>
    <h2>Conclusion</h2>
    <p>Readable summary + engagement line</p>
  </section>

  <section>
    <h2>Source</h2>
    <p><a href="${sourceUrl}" target="_blank" rel="nofollow noopener noreferrer">Read full news on NDTV</a></p>
  </section>
</article>

IMPORTANT:
- Internal links naturally fit hone chahiye, spam nahi
- Source link me exactly NDTV source URL use karo
- Output ka first tag <article> aur last tag </article> hona chahiye
- Headline factual ho, clickbait nahi`;
}

async function generateSeoArticle({ title, description, sourceUrl = "#", category = "General", debug = false }) {
  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL;

  const safeTitle = sanitizeTitle(title || "Latest News Update");
  const safeDescription = sanitizeTitle(description || safeTitle);

  const fallbackHtml = ensureArticleEndsClean(
    ensureSourceSection(
      ensureReadyToGrowSection(
        `<article>
          <h1>${safeTitle}</h1>
          <p>${safeDescription}</p>
          <section>
            <h2>Breaking News Details</h2>
            <p>${safeDescription}</p>
          </section>
          <section>
            <h2>Kya Hua Tha (Full Story)</h2>
            <p>Is story ki detailed jaankari source update ke basis par cover ki gayi hai.</p>
          </section>
          <section>
            <h2>Key Highlights</h2>
            <ul>
              <li>Yeh ek fresh news development hai.</li>
              <li>Isme source-based context diya gaya hai.</li>
              <li>Reader ke liye summary readable format me rakhi gayi hai.</li>
            </ul>
          </section>
          <section>
            <h2>Iska Impact Kya Hoga</h2>
            <p>Is development ka direct asar public discussion aur related sector par pad sakta hai.</p>
          </section>
          <section>
            <h2>Conclusion</h2>
            <p>Jaise hi aur update aayegi, is story ko aur context ke saath samjha ja sakta hai.</p>
          </section>
        </article>`,
      ),
      sourceUrl
    )
  );

  if (!apiKey || !apiUrl) {
    return {
      title: safeTitle,
      content: fallbackHtml,
    };
  }

  let bestContent = fallbackHtml;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const rawContent = await callAiChat(apiUrl, apiKey, [
        {
          role: "system",
          content: "You are a senior SEO news writer for a Hindi-English news site. Return only clean HTML.",
        },
        {
          role: "user",
          content: buildPrompt({
            title: safeTitle,
            description: safeDescription,
            sourceUrl,
            category,
          }),
        },
      ]);

      let normalized = normalizeArticleHtml(rawContent, safeTitle, safeDescription);
      normalized = ensureReadyToGrowSection(normalized);
      normalized = ensureSourceSection(normalized, sourceUrl);
      normalized = ensureArticleEndsClean(normalized);

      let finalContent = normalized;
      let wordCount = getWordCount(finalContent);
      const structureOk = hasRequiredStructure(finalContent);

      if (structureOk && wordCount < 1000) {
        const expandedContent = await callAiChat(apiUrl, apiKey, [
          {
            role: "system",
            content: "You are a senior SEO news writer. Expand the article while preserving HTML structure. Return only clean HTML.",
          },
          {
            role: "user",
            content: buildExpansionPrompt({
              title: safeTitle,
              description: safeDescription,
              sourceUrl,
              category,
              currentHtml: finalContent,
              currentWordCount: wordCount,
            }),
          },
        ], 90000);

        if (expandedContent) {
          finalContent = normalizeArticleHtml(expandedContent, safeTitle, safeDescription);
          finalContent = ensureReadyToGrowSection(finalContent);
          finalContent = ensureSourceSection(finalContent, sourceUrl);
          finalContent = ensureArticleEndsClean(finalContent);
          wordCount = getWordCount(finalContent);
        }
      }

      if (wordCount < 1000 && structureOk) {
        finalContent = expandShortArticleLocally(finalContent, {
          title: safeTitle,
          description: safeDescription,
          category,
          sourceUrl,
        });
        finalContent = ensureReadyToGrowSection(finalContent);
        finalContent = ensureSourceSection(finalContent, sourceUrl);
        finalContent = ensureArticleEndsClean(finalContent);
        wordCount = getWordCount(finalContent);
      }

      bestContent = finalContent;

      const finalStructureOk = hasRequiredStructure(finalContent);

      if (wordCount >= 1000 && wordCount <= 1250 && finalStructureOk) {
        return {
          title: safeTitle,
          content: finalContent,
        };
      }

      if (debug) {
        console.warn("[AI] Regeneration triggered", {
          attempt,
          wordCount,
          structureOk: finalStructureOk,
        });
      }
    } catch (error) {
      if (debug) {
        console.error("[AI] Generation error", error);
      }
    }
  }

  return {
    title: safeTitle,
    content: bestContent,
  };
}

export async function generateHinglishArticle(title, description, options = {}) {
  return generateSeoArticle({
    title,
    description,
    sourceUrl: options.sourceUrl || "#",
    category: options.category || "General",
    debug: !!options.debug,
  });
}

export async function generateBlog(topic, category = "General", options = {}) {
  return generateSeoArticle({
    title: topic,
    description: options.description || topic,
    sourceUrl: options.sourceUrl || "#",
    category,
    debug: !!options.debug,
  });
}
