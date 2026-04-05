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

function escapeHtml(value = "") {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHtmlTags(value = "") {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeTitleForCompare(value = "") {
  return sanitizeTitle(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isTooSimilarTitle(candidate = "", sourceTitle = "") {
  const normalizedCandidate = normalizeTitleForCompare(candidate);
  const normalizedSource = normalizeTitleForCompare(sourceTitle);

  if (!normalizedCandidate || !normalizedSource) {
    return false;
  }

  if (normalizedCandidate === normalizedSource) {
    return true;
  }

  const candidateWords = normalizedCandidate.split(" ").filter(Boolean);
  const sourceWords = new Set(normalizedSource.split(" ").filter(Boolean));
  const commonWords = candidateWords.filter((word) => sourceWords.has(word)).length;
  const overlapRatio = commonWords / Math.max(candidateWords.length, 1);

  return overlapRatio >= 0.85;
}

function normalizeArticleHtml(content, fallbackTitle, fallbackDescription) {
  let html = stripUnsafeTags(stripCodeFences(content));

  const articleStart = html.search(/<article[\s>]/i);
  if (articleStart !== -1) {
    html = html.substring(articleStart);
  }

  const articleEnd = html.search(/<\/article>/i);
  if (articleEnd !== -1) {
    html = html.substring(0, articleEnd + 10);
  }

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

function ensureArticleEndsClean(content = "") {
  return content.replace(/\s+<\/article>/i, "</article>").trim();
}

function ensureBlogInternalLinks(content = "", categorySlug = "general") {
  if (/Explore more finance blogs/i.test(content)) {
    return content;
  }

  const section = `
<section>
  <h2>Explore More Finance Blogs</h2>
  <p>Agar aap is topic ko aur depth me samajhna chahte ho, toh <a href="https://ezyfinance.info/blog" target="_blank" rel="noopener noreferrer">latest finance blogs</a> bhi explore kar sakte ho.</p>
  <p>Is category ke aur explainers ke liye <a href="https://ezyfinance.info/blog/${categorySlug}" target="_blank" rel="noopener noreferrer">category archive</a> open karo aur relevant insights compare karo.</p>
</section>`;

  return content.replace(/<\/article>\s*$/i, `${section}</article>`);
}

function buildStrictFallbackBlog({ title, description, category, categorySlug }) {
  const safeTitle = escapeHtml(title || "Finance Blog");
  const safeDescription = escapeHtml(description || safeTitle);
  const safeCategory = escapeHtml(category || "General");

  return ensureArticleEndsClean(
    ensureBlogInternalLinks(
      `<article>
        <h1>${safeTitle}</h1>
        <p>${safeDescription}</p>
        <section>
          <h2>Is Blog Me Kya Cover Hoga</h2>
          <p>Is blog me ${safeCategory} se related core idea ko simple Hinglish me break kiya gaya hai taki beginner aur regular reader dono ko clarity mile.</p>
          <p>Focus headline repeat karna nahi, balki topic ko context, use case aur practical relevance ke saath samjhana hai.</p>
        </section>
        <section>
          <h2>Topic Ko Simple Tarike Se Samjhein</h2>
          <p>${safeDescription}</p>
          <p>Reader ke point of view se dekha jaye toh sabse pehle basic definition, context aur common confusion clear karna zaroori hota hai.</p>
        </section>
        <section>
          <h2>Key Takeaways</h2>
          <ul>
            <li>Topic ko simplified Hinglish me explain kiya gaya hai.</li>
            <li>Category context aur practical usage dono include kiye gaye hain.</li>
            <li>Reader ko next step sochne layak actionable clarity di gayi hai.</li>
          </ul>
        </section>
        <section>
          <h2>Conclusion</h2>
          <p>Short me, yeh blog topic ko readable, practical aur beginner-friendly format me samjhata hai taki aap confidence ke saath next decision le sako.</p>
        </section>
      </article>`,
      categorySlug
    )
  );
}

function extractArticleTitle(content = "", fallbackTitle = "") {
  const titleMatch = content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const extractedTitle = sanitizeTitle(stripHtmlTags(titleMatch?.[1] || ""));
  return extractedTitle || fallbackTitle;
}

function hasRequiredBlogStructure(content = "") {
  const requiredPatterns = [
    /<article[\s>]/i,
    /<h1>.*?<\/h1>/is,
    /<h2>\s*Is Blog Me Kya Cover Hoga\s*<\/h2>/i,
    /<h2>\s*Topic Ko Simple Tarike Se Samjhein\s*<\/h2>/i,
    /<h2>\s*Step by Step Breakdown\s*<\/h2>/i,
    /<h2>\s*Practical Examples Ya Use Cases\s*<\/h2>/i,
    /<h2>\s*Common Mistakes Ya Myths\s*<\/h2>/i,
    /<h2>\s*Action Plan For Readers\s*<\/h2>/i,
    /<h2>\s*Explore More Finance Blogs\s*<\/h2>/i,
    /<h2>\s*Conclusion\s*<\/h2>/i,
  ];

  return requiredPatterns.every((pattern) => pattern.test(content));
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
        temperature: 0.74,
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

function buildBlogTitlePrompt({ topic, category }) {
  return `Tum ek senior Hinglish finance blog editor ho.

TASK:
- Neeche diye gaye topic ko SEO friendly Hinglish blog title me rewrite karo
- Title practical, curiosity-driven aur natural hona chahiye
- Clickbait, fake urgency, ya news headline style avoid karo
- Output ONLY ek single line title do
- Quotes, markdown, explanation ya label mat do
- Maximum 90 characters
- Reader ko lage ki yeh blog explain karega, sirf update nahi dega

TOPIC:
${topic}

CATEGORY:
${category || "General"}`;
}

function buildBlogPrompt({ topic, articleTitle, category, categorySlug }) {
  return `Write a detailed SEO optimized Hinglish finance blog article.

BLOG TOPIC:
${topic}

USE THIS EXACT H1 TITLE:
${articleTitle}

CATEGORY (STRICT - DO NOT CHANGE):
${category || "General"}

STRICT REQUIREMENTS:
- 1100 to 1400 words
- Hinglish only (Hindi in English letters)
- Roman Hindi dominant explanatory tone
- Output ONLY clean HTML
- No markdown
- No code fence
- No script tag
- No style tag
- News-reporting tone avoid karo
- "breaking", "abhi abhi", "latest update" jaisi wording avoid karo
- Article ko explainer + value-first blog ki tarah likho
- Topic ko beginner-friendly aur practical banao
- Generic filler avoid karo
- Clear examples, framework, and reader takeaway include karo
- Category ko strictly maintain karo

STRICT HTML STRUCTURE:
<article>
  <h1>Main blog title</h1>
  <p>Strong intro with promise, context, and reader hook</p>

  <section>
    <h2>Is Blog Me Kya Cover Hoga</h2>
    <p>Reader ko clear expectation do</p>
    <p>Topic ka value angle explain karo</p>
  </section>

  <section>
    <h2>Topic Ko Simple Tarike Se Samjhein</h2>
    <p>Definition ya basic idea explain karo</p>
    <p>Easy language me context do</p>
  </section>

  <section>
    <h2>Step by Step Breakdown</h2>
    <p>Structured explanation do</p>
    <p>Sub-parts me clarity do</p>
  </section>

  <section>
    <h2>Practical Examples Ya Use Cases</h2>
    <p>Real-life ya relatable examples do</p>
    <p>Reader ko implementation sochne me help karo</p>
  </section>

  <section>
    <h2>Common Mistakes Ya Myths</h2>
    <ul>
      <li>Important mistake ya myth</li>
      <li>Important mistake ya myth</li>
      <li>Important mistake ya myth</li>
    </ul>
  </section>

  <section>
    <h2>Action Plan For Readers</h2>
    <p>Reader ko next steps do</p>
    <p>Simple checklist ya decision lens do</p>
  </section>

  <section>
    <h2>Explore More Finance Blogs</h2>
    <p>Agar aap is topic ko aur depth me samajhna chahte ho, toh <a href="https://ezyfinance.info/blog" target="_blank" rel="noopener noreferrer">latest finance blogs</a> bhi explore kar sakte ho.</p>
    <p>Is category ke aur explainers ke liye <a href="https://ezyfinance.info/blog/${categorySlug}" target="_blank" rel="noopener noreferrer">category archive</a> open karo aur relevant insights compare karo.</p>
  </section>

  <section>
    <h2>Conclusion</h2>
    <p>Short, confident summary + final reader takeaway</p>
  </section>
</article>`;
}

function buildBlogExpansionPrompt({ topic, category, currentHtml, currentWordCount }) {
  return `Neeche diya gaya blog structure sahi hai lekin article aur depth demand karta hai.

TASK:
- Isi finance blog ko expand karo
- Final output 1100 se 1400 words ke beech ho
- Existing HTML structure maintain karo
- Value-first blog tone preserve karo
- Reader clarity, examples aur actionable explanation badhao
- Output ONLY clean HTML article do

TOPIC:
${topic}

CATEGORY:
${category}

CURRENT WORD COUNT:
${currentWordCount}

CURRENT HTML:
${currentHtml}`;
}

function expandShortBlogLocally(content, { title, topic, category, categorySlug }) {
  if (getWordCount(content) >= 1100) {
    return content;
  }

  const expansion = `
<section>
  <h2>Advanced Reader Notes</h2>
  <p>${title} ko sirf ek isolated concept ki tarah dekhna enough nahi hota. Jab hum ${category} context me is topic ko dekhte hain, tab clarity milti hai ki iska actual role planning, execution aur risk management me kaise nikal kar aata hai.</p>
  <p>${topic} jaise subjects me readers aksar ya toh sirf theory par atak jaate hain ya bina proper framework ke direct execution start kar dete hain. Dono situations me confusion badhta hai. Isi liye pehle concept, phir example, aur phir action plan samajhna best approach hoti hai.</p>
</section>

<section>
  <h2>Quick Self-Check Framework</h2>
  <p>Khud se teen sawal poochna useful hota hai: kya mujhe basic concept clear hai, kya mujhe iska practical use case samajh aa raha hai, aur kya main next step ko realistically execute kar sakta hoon. Agar in tino ka answer yes nahi hai, toh pehle learning phase ko strengthen karna chahiye.</p>
  <p>Aur depth ke liye aap <a href="https://ezyfinance.info/blog/${categorySlug}" target="_blank" rel="noopener noreferrer">same category ke aur blogs</a> compare kar sakte ho, jisse patterns aur decision logic aur clear hota hai.</p>
</section>`;

  return content.replace(/<\/article>\s*$/i, `${expansion}</article>`);
}

export async function generateBlog(topic, category = "General", options = {}) {
  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL;
  const safeTopic = sanitizeTitle(topic || "Finance Blog");
  const safeCategory = sanitizeTitle(category || "General");
  const categorySlug = options.categorySlug || "general";
  let articleTitle = safeTopic;
  let fallbackHtml = buildStrictFallbackBlog({
    title: articleTitle,
    description: safeTopic,
    category: safeCategory,
    categorySlug,
  });

  if (!apiKey || !apiUrl) {
    return {
      title: articleTitle,
      content: fallbackHtml,
    };
  }

  try {
    const rawTitle = await callAiChat(apiUrl, apiKey, [
      {
        role: "system",
        content: "You rewrite finance blog topics into natural, SEO-friendly Hinglish blog titles. Return only one clean title line.",
      },
      {
        role: "user",
        content: buildBlogTitlePrompt({ topic: safeTopic, category: safeCategory }),
      },
    ], 30000);

    const cleanedTitle = sanitizeTitle(stripHtmlTags(rawTitle));
    if (cleanedTitle && !isTooSimilarTitle(cleanedTitle, safeTopic)) {
      articleTitle = cleanedTitle;
      fallbackHtml = buildStrictFallbackBlog({
        title: articleTitle,
        description: safeTopic,
        category: safeCategory,
        categorySlug,
      });
    }
  } catch (error) {
    if (options.debug) {
      console.error("[BLOG_AI] Title generation error", error);
    }
  }

  let bestContent = fallbackHtml;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const rawContent = await callAiChat(apiUrl, apiKey, [
        {
          role: "system",
          content: "You are a senior Hinglish finance blogger. Write value-first, practical explainers in Roman Hindi dominant Hinglish and return only clean HTML.",
        },
        {
          role: "user",
          content: buildBlogPrompt({
            topic: safeTopic,
            articleTitle,
            category: safeCategory,
            categorySlug,
          }),
        },
      ]);

      const extractedTitle = extractArticleTitle(rawContent, articleTitle);
      if (extractedTitle && !isTooSimilarTitle(extractedTitle, safeTopic)) {
        articleTitle = extractedTitle;
      }

      let normalized = normalizeArticleHtml(rawContent, articleTitle, safeTopic);
      normalized = ensureBlogInternalLinks(normalized, categorySlug);
      normalized = ensureArticleEndsClean(normalized);

      let wordCount = getWordCount(normalized);
      if (hasRequiredBlogStructure(normalized) && wordCount < 1100) {
        const expandedContent = await callAiChat(apiUrl, apiKey, [
          {
            role: "system",
            content: "You expand finance blog articles while preserving HTML structure and a practical Hinglish explainer tone. Return only clean HTML.",
          },
          {
            role: "user",
            content: buildBlogExpansionPrompt({
              topic: safeTopic,
              category: safeCategory,
              currentHtml: normalized,
              currentWordCount: wordCount,
            }),
          },
        ]);

        if (expandedContent) {
          normalized = normalizeArticleHtml(expandedContent, articleTitle, safeTopic);
          normalized = ensureBlogInternalLinks(normalized, categorySlug);
          normalized = ensureArticleEndsClean(normalized);
          wordCount = getWordCount(normalized);
        }
      }

      if (wordCount < 1100 && hasRequiredBlogStructure(normalized)) {
        normalized = expandShortBlogLocally(normalized, {
          title: articleTitle,
          topic: safeTopic,
          category: safeCategory,
          categorySlug,
        });
        normalized = ensureBlogInternalLinks(normalized, categorySlug);
        normalized = ensureArticleEndsClean(normalized);
      }

      bestContent = normalized;

      if (hasRequiredBlogStructure(bestContent) && getWordCount(bestContent) >= 1000) {
        return {
          title: articleTitle,
          content: bestContent,
        };
      }
    } catch (error) {
      if (options.debug) {
        console.error("[BLOG_AI] Generation error", { attempt, error });
      }
    }
  }

  return {
    title: articleTitle,
    content: bestContent,
  };
}
