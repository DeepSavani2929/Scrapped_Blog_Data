const puppeteer = require("puppeteer");
const Blog = require("../model/blog");

const scrapeBlogs = async () => {
  try {
    const totalPages = 53;
    let allBlogs = [];

    const browser = await puppeteer.launch({
      headless: true,
    });

    const page = await browser.newPage();

    console.log("Starting scraping of all pages...");

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const pageURL =
        pageNum === 1
          ? "https://visioninfotech.net/blog/"
          : `https://visioninfotech.net/blog/page/${pageNum}/`;

      console.log(`Opening page ${pageNum}: ${pageURL}`);

      await page.goto(pageURL, { waitUntil: "networkidle2" });

      const blogs = await page.evaluate(() => {
        const blogItems = document.querySelectorAll(".blog-content-box");
        const results = [];

        blogItems.forEach((el) => {
          const dateText =
            el.querySelector(".post-date")?.innerText.trim() || "";
          const category =
            el.querySelector(".post-category a")?.innerText.trim() || "";
          const title =
            el.querySelector(".entry-title a")?.innerText.trim() || "";
          const url = el.querySelector(".entry-title a")?.href || "";

          if (title) {
            results.push({
              title,
              date: dateText,
              category,
              url,
            });
          }
        });

        return results;
      });

      console.log(`Found ${blogs.length} blogs on page ${pageNum}`);

      allBlogs.push(...blogs);
    }

    await browser.close();

    console.log(`Total blogs scraped from all pages: ${allBlogs.length}`);

    let savedCount = 0;

    for (const blog of allBlogs) {
      const exists = await Blog.findOne({
        title: blog.title,
        date: blog.date,
      });

      if (!exists) {
        await Blog.create(blog);
        savedCount++;
      }
    }

    console.log(`Saved ${savedCount} new blogs`);
  } catch (error) {
    console.error("Scraping failed:", error);
  }
};

module.exports = { scrapeBlogs };
