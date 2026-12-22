# Link previews

Every new HTML page and post must explicitly set a relevant preview image before publication.

- For Jekyll pages and posts, set `image: /assets/og/example.jpg` in front matter. Reuse an existing photo under `/assets/img/` when suitable. The site fallback is a safety net only.
- For standalone HTML, include `og:title` and an absolute HTTPS `og:image` in the head. Previews must work without JavaScript.
- Use a JPEG or PNG at least 900 pixels wide. Keep the HTML under 1 MB and the image under 10 MB. See [Apple’s Messages guidance](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages).
- Run `bundle exec ruby _scripts/check-previews.rb` before finishing. It builds the site without the fallback so missing images fail the check.
