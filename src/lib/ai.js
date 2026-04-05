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

function getCurrentYear() {
  return new Date().getUTCFullYear().toString();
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

function sourceMentionsYear(sourceText = "", year = "") {
  if (!year) {
    return false;
  }

  const yearPattern = new RegExp(`\\b${year}\\b`);
  return yearPattern.test(sourceText);
}

function normalizeYearMentions(text = "", { sourceText = "", currentYear = getCurrentYear() } = {}) {
  if (!text) {
    return text;
  }

  if (currentYear === "2024") {
    return text;
  }

  if (sourceMentionsYear(sourceText, "2024")) {
    return text;
  }

  return text.replace(/\b2024\b/g, currentYear);
}

function extractNumericTokens(text = "") {
  const matches = text.match(/\b\d[\d,./:-]*%?\b/g);
  return new Set((matches || []).map((token) => token.trim()).filter(Boolean));
}

function extractMonthDateTokens(text = "") {
  const matches = text.match(
    /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:,\s*\d{4})?\b/gi
  );

  return new Set((matches || []).map((token) => token.toLowerCase().replace(/\s+/g, " ").trim()));
}

function getUnsupportedFigureDetails(content = "", sourceText = "") {
  const contentText = getPlainText(content);
  const sourceFigures = extractNumericTokens(sourceText);
  const contentFigures = extractNumericTokens(contentText);
  const unsupportedFigures = [...contentFigures].filter((token) => !sourceFigures.has(token));

  const sourceDates = extractMonthDateTokens(sourceText);
  const contentDates = extractMonthDateTokens(contentText);
  const unsupportedDates = [...contentDates].filter((token) => !sourceDates.has(token));

  return {
    hasUnsupportedFigures: unsupportedFigures.length > 0 || unsupportedDates.length > 0,
    unsupportedFigures,
    unsupportedDates,
  };
}

function buildFigureSafetyInstructions(sourceText = "") {
  const numericTokens = [...extractNumericTokens(sourceText)];
  const monthDateTokens = [...extractMonthDateTokens(sourceText)];

  return `FACT SAFETY RULES:
- Source title aur summary ke bahar ka koi bhi fact add mat karo
- Koi bhi number, score, runs, wickets, seats, votes, percentage, money figure, year, date, time ya count invent mat karo
- Agar exact figure source me nahi diya gaya hai, toh clearly likho: "source me exact figure share nahi ki gayi"
- Agar exact date source me nahi di gayi hai, toh clearly likho: "source me exact date mention nahi hai"
- Jitna data mila hai sirf utna hi explain karo
- Missing info ko guess, estimate, assume, calculate ya fill mat karo
- Agar stats ya timeline incomplete hai, toh usko incomplete hi batao
- Allowed exact numeric tokens from source: ${numericTokens.length ? numericTokens.join(", ") : "none"}
- Allowed exact month/date mentions from source: ${monthDateTokens.length ? monthDateTokens.join(", ") : "none"}`;
}

function normalizeArticleHtml(content, fallbackTitle, fallbackDescription) {
  let html = stripUnsafeTags(stripCodeFences(content));

  // 🚀 FIX: Remove anything before <article>
  const articleStart = html.search(/<article[\s>]/i);
  if (articleStart !== -1) {
    html = html.substring(articleStart);
  }

  // 🚀 FIX: Remove anything after </article>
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

function buildStrictFallbackArticle({ title, description, sourceUrl = "#" }) {
  const safeTitle = escapeHtml(title || "Latest News Update");
  const safeDescription = escapeHtml(description || safeTitle);
  const safeSourceUrl = sourceUrl || "#";

  return ensureArticleEndsClean(
    ensureSourceSection(
      ensureReadyToGrowSection(
        `<article>
          <h1>${safeTitle}</h1>
          <p>${safeDescription}</p>
          <section>
            <h2>Breaking News Details</h2>
            <p>${safeDescription}</p>
            <p>Is update me hum sirf wahi information explain kar rahe hain jo source title aur summary me directly di gayi hai.</p>
          </section>
          <section>
            <h2>Kya Hua Tha (Full Story)</h2>
            <p>Source ke basis par jo development saamne aayi hai usko simple aur clear tareeke se summarize kiya gaya hai.</p>
            <p>Jahan exact figure, date, runs, score ya kisi specific count ki detail source me nahi di gayi, wahan usko guess nahi kiya gaya hai.</p>
          </section>
          <section>
            <h2>Key Highlights</h2>
            <ul>
              <li>Article me sirf source-based information use ki gayi hai.</li>
              <li>Koi extra number ya date apni taraf se add nahi ki gayi hai.</li>
              <li>Missing details ko clearly missing context ke roop me treat kiya gaya hai.</li>
            </ul>
          </section>
          <section>
            <h2>Iska Impact Kya Hoga</h2>
            <p>Is tarah ki story ko samajhne ke liye source me jo context available hai wahi sabse important base hota hai.</p>
            <p>Aage aur verified update aane par picture aur clear ho sakti hai, lekin abhi ke liye sirf available information ko hi explain kiya jana chahiye.</p>
          </section>
          <section>
            <h2>Conclusion</h2>
            <p>Yeh article available source context ko bina guesswork ke explain karta hai, taaki reader ko clean aur factual summary mile.</p>
          </section>
        </article>`,
      ),
      safeSourceUrl
    )
  );
}

function extractArticleTitle(content = "", fallbackTitle = "") {
  const titleMatch = content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const extractedTitle = sanitizeTitle(stripHtmlTags(titleMatch?.[1] || ""));

  return extractedTitle || fallbackTitle;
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
    /Read full source report/i,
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
  <p>Agar aap market ko aur closely track karna chahte ho, toh <a href="https://ezyfinance.info/" target="_blank" rel="noopener noreferrer">latest finance homepage</a> check kar sakte ho.</p>
  <p>Category wise updates ke liye <a href="https://ezyfinance.info/categories" target="_blank" rel="noopener noreferrer">finance categories</a> explore karo.</p>
  <p>Specific sector stories ke liye <a href="https://ezyfinance.info/category/stock-market" target="_blank" rel="noopener noreferrer">stock market section</a> aur <a href="https://ezyfinance.info/category/crypto" target="_blank" rel="noopener noreferrer">crypto section</a> bhi dekh sakte ho.</p>
</section>`;

  return content.replace(/<\/article>\s*$/i, `${section}</article>`);
}

function ensureSourceSection(content = "", sourceUrl = "#") {
  const safeSourceUrl = sourceUrl || "#";

  if (/Read full source report/i.test(content)) {
    return content.replace(
      /<a href="[^"]*"([^>]*)>\s*Read full source report\s*<\/a>/i,
      `<a href="${safeSourceUrl}" target="_blank" rel="nofollow noopener noreferrer"$1>Read full source report</a>`
    );
  }

  const sourceSection = `
<section>
  <h2>Source</h2>
  <p>
    <a href="${safeSourceUrl}" target="_blank" rel="nofollow noopener noreferrer">Read full source report</a>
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
  <p>Latest update ke liye aap hamare <a href="https://ezyfinance.info/">latest finance news</a> section, <a href="https://ezyfinance.info/categories">finance categories</a> page, aur original source ke liye <a href="${sourceUrl}" target="_blank" rel="nofollow noopener noreferrer">Read full source report</a> bhi check kar sakte hain.</p>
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

function buildTitlePrompt({ title, description, category, contentLabel = "news" }) {
  const currentYear = getCurrentYear();
  const sourceContext = `${title} ${description || title}`;

  return `Tum ek Hindi-English ${contentLabel} editor ho.

TASK:
- Neeche diye gaye English/source title ko Hinglish me rewrite karo
- SEO friendly aur human readable headline banao
- Headline factual honi chahiye, clickbait nahi
- Proper nouns jaise Google, Android, Modi waise hi reh sakte hain
- Headline source title ki exact copy nahi honi chahiye
- Headline me Roman Hindi/Hinglish dominant honi chahiye, pure English line nahi
- Output ONLY ek single line title do
- Quotes, markdown, explanation ya label mat do
- Maximum 85 characters
- Title natural Hinglish me hona chahiye, pure English headline nahi
- Agar year mention karna zaroori ho, toh current year ${currentYear} hi use karo
- Kabhi bhi default se 2024 mat likho jab tak source me explicitly 2024 na diya ho
${buildFigureSafetyInstructions(sourceContext)}

SOURCE TITLE:
${title}

SUMMARY:
${description || title}

CATEGORY:
${category || "General"}`;
}

function buildExpansionPrompt({ title, description, sourceUrl, category, currentHtml, currentWordCount, contentLabel = "news" }) {
  const currentYear = getCurrentYear();
  const sourceContext = `${title} ${description || title}`;

  return `Neeche diya gaya article structure sahi hai lekin words kam hain.

TASK:
- Isi ${contentLabel} article ko expand karo
- Final output 1000 se 1200 words ke beech ho
- Existing HTML structure ko maintain karo
- Same facts aur same source context rakho
- Har section me zyada useful detail add karo
- Agar source me exact figure/date/score/runs nahi hai, toh usko invent nahi karna; uski missing context ko simple language me explain karna
- Output ONLY clean HTML article do
- Agar year mention karna zaroori ho, toh ${currentYear} use karo
- 2024 tabhi use karo jab source me explicitly 2024 ho
${buildFigureSafetyInstructions(sourceContext)}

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

function buildPrompt({ sourceTitle, articleTitle, description, sourceUrl, category, contentLabel = "news" }) {
  const currentYear = getCurrentYear();
  const sourceContext = `${sourceTitle} ${description || sourceTitle}`;

  return `Write a detailed SEO optimized Hinglish ${contentLabel} article.

SOURCE TOPIC:
${sourceTitle}

USE THIS EXACT H1 TITLE:
${articleTitle}

SUMMARY:
${description || sourceTitle}

CATEGORY:
CATEGORY (STRICT - DO NOT CHANGE):
${category || "General"}

IMPORTANT:
- Tumhe EXACT isi category ko follow karna hai
- Category guess nahi karni
- Category change nahi karni
- <h1> me EXACT provided Hinglish title hi use karna hai
- English RSS/source title ko as-it-is copy nahi karna

SOURCE_URL:
${sourceUrl}

STRICT REQUIREMENTS:
- 1000 to 1200 words
- Hinglish only (Hindi in English letters)
- Roman Hindi dominant Indian news tone
- No pure English paragraphs
- English sirf brand names, company names, places, product names, ya unavoidable finance/tech terms ke liye use karo
- Har section me Hindi tone natural rehni chahiye
- No robotic AI tone
- No fake claims
- No date or time generation inside content
- Use ONLY source title + summary based facts
- Agar source me exact figure/date/score/runs/count nahi hai, toh usko invent nahi karna
- Missing figure ko clearly source-missing batao
- Agar year mention karna zaroori ho, toh current year ${currentYear} use karo
- 2024 ya kisi bhi purane saal ko default se mat likho jab tak source me wahi year explicitly na ho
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
    <p>Agar aap market ko aur closely track karna chahte ho, toh <a href="https://ezyfinance.info/" target="_blank" rel="noopener noreferrer">latest finance homepage</a> check kar sakte ho.</p>
    <p>Category wise updates ke liye <a href="https://ezyfinance.info/categories" target="_blank" rel="noopener noreferrer">finance categories</a> explore karo.</p>
    <p>Specific sector stories ke liye <a href="https://ezyfinance.info/category/stock-market" target="_blank" rel="noopener noreferrer">stock market section</a> aur <a href="https://ezyfinance.info/category/crypto" target="_blank" rel="noopener noreferrer">crypto section</a> bhi dekh sakte ho.</p>
  </section>

  <section>
    <h2>Conclusion</h2>
    <p>Readable summary + engagement line</p>
  </section>

  <section>
    <h2>Source</h2>
    <p><a href="${sourceUrl}" target="_blank" rel="nofollow noopener noreferrer">Read full source report</a></p>
  </section>
</article>

IMPORTANT:
- Internal links naturally fit hone chahiye, spam nahi
- Source link me exactly original source URL use karo
- Output ka first tag <article> aur last tag </article> hona chahiye
- Headline factual ho, clickbait nahi
${buildFigureSafetyInstructions(sourceContext)}`;
}

async function generateSeoArticle({ title, description, sourceUrl = "#", category = "General", debug = false, contentLabel = "news" }) {
  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL;

  const safeSourceTitle = sanitizeTitle(title || "Latest News Update");
  const safeDescription = sanitizeTitle(description || safeSourceTitle);
  const sourceContext = `${safeSourceTitle} ${safeDescription}`;
  let articleTitle = safeSourceTitle;
  const strictFallbackHtml = buildStrictFallbackArticle({
    title: articleTitle,
    description: safeDescription,
    sourceUrl,
  });

  if (apiKey && apiUrl) {
    try {
      const rawTitle = await callAiChat(apiUrl, apiKey, [
        {
          role: "system",
          content: `You rewrite English ${contentLabel} headlines into natural Roman Hindi dominant Hinglish headlines. Return only one clean title line.`,
        },
        {
          role: "user",
          content: buildTitlePrompt({
            title: safeSourceTitle,
            description: safeDescription,
            category,
            contentLabel,
          }),
        },
      ], 30000);

      const cleanedTitle = sanitizeTitle(stripHtmlTags(rawTitle));
      const normalizedTitle = normalizeYearMentions(cleanedTitle, {
        sourceText: sourceContext,
      });

      if (normalizedTitle && !isTooSimilarTitle(normalizedTitle, safeSourceTitle)) {
        articleTitle = normalizedTitle;
      }
    } catch (error) {
      if (debug) {
        console.error("[AI] Title generation error", error);
      }
    }
  }

  let fallbackHtml = strictFallbackHtml;

  if (!apiKey || !apiUrl) {
    return {
      title: articleTitle,
      content: fallbackHtml,
    };
  }

  let bestContent = fallbackHtml;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const rawContent = await callAiChat(apiUrl, apiKey, [
        {
          role: "system",
          content: `You are a senior SEO ${contentLabel} writer for a Hinglish finance site. Write in Roman Hindi dominant Hinglish and return only clean HTML.`,
        },
        {
          role: "user",
          content: buildPrompt({
            sourceTitle: safeSourceTitle,
            articleTitle,
            description: safeDescription,
            sourceUrl,
            category,
            contentLabel,
          }),
        },
      ]);

      const extractedTitle = extractArticleTitle(rawContent, articleTitle);
      const normalizedExtractedTitle = normalizeYearMentions(extractedTitle, {
        sourceText: sourceContext,
      });

      if (normalizedExtractedTitle && !isTooSimilarTitle(normalizedExtractedTitle, safeSourceTitle)) {
        articleTitle = normalizedExtractedTitle;
        fallbackHtml = buildStrictFallbackArticle({
          title: articleTitle,
          description: safeDescription,
          sourceUrl,
        });
      }

      let normalized = normalizeArticleHtml(rawContent, articleTitle, safeDescription);
      normalized = normalizeYearMentions(normalized, {
        sourceText: sourceContext,
      });
      normalized = ensureReadyToGrowSection(normalized);
      normalized = ensureSourceSection(normalized, sourceUrl);
      normalized = ensureArticleEndsClean(normalized);

      const figureCheck = getUnsupportedFigureDetails(normalized, sourceContext);
      if (figureCheck.hasUnsupportedFigures) {
        if (debug) {
          console.warn("[AI] Unsupported figures detected in initial generation", figureCheck);
        }
        bestContent = fallbackHtml;
        continue;
      }

      let finalContent = normalized;
      let wordCount = getWordCount(finalContent);
      const structureOk = hasRequiredStructure(finalContent);

      if (structureOk && wordCount < 1000) {
        const expandedContent = await callAiChat(apiUrl, apiKey, [
        {
          role: "system",
          content: `You are a senior SEO ${contentLabel} writer. Expand the article in Roman Hindi dominant Hinglish while preserving HTML structure. Return only clean HTML.`,
          },
          {
            role: "user",
            content: buildExpansionPrompt({
              title: articleTitle,
              description: safeDescription,
              sourceUrl,
              category,
              currentHtml: finalContent,
              currentWordCount: wordCount,
              contentLabel,
            }),
          },
        ], 90000);

        if (expandedContent) {
          finalContent = normalizeArticleHtml(expandedContent, articleTitle, safeDescription);
          finalContent = normalizeYearMentions(finalContent, {
            sourceText: sourceContext,
          });
          finalContent = ensureReadyToGrowSection(finalContent);
          finalContent = ensureSourceSection(finalContent, sourceUrl);
          finalContent = ensureArticleEndsClean(finalContent);
          wordCount = getWordCount(finalContent);

          const expandedFigureCheck = getUnsupportedFigureDetails(finalContent, sourceContext);
          if (expandedFigureCheck.hasUnsupportedFigures) {
            if (debug) {
              console.warn("[AI] Unsupported figures detected in expansion", expandedFigureCheck);
            }
            finalContent = fallbackHtml;
            wordCount = getWordCount(finalContent);
          }
        }
      }

      if (wordCount < 1000 && structureOk) {
        finalContent = expandShortArticleLocally(finalContent, {
          title: articleTitle,
          description: safeDescription,
          category,
          sourceUrl,
        });
        finalContent = normalizeYearMentions(finalContent, {
          sourceText: sourceContext,
        });
        finalContent = ensureReadyToGrowSection(finalContent);
        finalContent = ensureSourceSection(finalContent, sourceUrl);
        finalContent = ensureArticleEndsClean(finalContent);
        wordCount = getWordCount(finalContent);
      }

      const finalFigureCheck = getUnsupportedFigureDetails(finalContent, sourceContext);
      if (finalFigureCheck.hasUnsupportedFigures) {
        if (debug) {
          console.warn("[AI] Unsupported figures detected in final content", finalFigureCheck);
        }
        finalContent = fallbackHtml;
        wordCount = getWordCount(finalContent);
      }

      bestContent = finalContent;

      const finalStructureOk = hasRequiredStructure(finalContent);

      if (wordCount >= 1000 && wordCount <= 1250 && finalStructureOk) {
        return {
          title: articleTitle,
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
    title: articleTitle,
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
    contentLabel: "news",
  });
}

export async function generateBlog(topic, category = "General", options = {}) {
  return generateSeoArticle({
    title: topic,
    description: options.description || topic,
    sourceUrl: options.sourceUrl || "#",
    category,
    debug: !!options.debug,
    contentLabel: "blog",
  });
}
