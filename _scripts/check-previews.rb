require "nokogiri"
require "tmpdir"
require "yaml"

Dir.chdir(File.expand_path("..", __dir__))
ENV["JEKYLL_ENV"] = "production"

Dir.mktmpdir do |tmp|
  # Disable only the fallback so each page must supply its own image.
  config = YAML.load_file("_config.yml")
  config.fetch("defaults").first.fetch("values").delete("image")
  file = File.join(tmp, "config.yml")
  File.write(file, config.to_yaml)
  site = File.join(tmp, "site")
  system("bundle", "exec", "jekyll", "build", "--config", file, "--destination", site, exception: true)

  pages = Dir.glob("**/*.html", base: site)
  abort "No HTML pages found" if pages.empty?
  errors = []
  pages.each do |page|
    path = File.join(site, page)
    errors << "#{page} exceeds 1 MB" if File.size(path) >= 1_000_000
    doc = Nokogiri::HTML(File.read(path))
    errors << "#{page} needs og:title" if doc.at_css('head meta[property="og:title"]')&.[]("content").to_s.strip.empty?
    images = doc.css('head meta[property="og:image"]')
    url = images.first&.[]("content").to_s
    prefix = config.fetch("url") + "/assets/"
    unless images.size == 1 && url.start_with?(prefix) && url.match?(/\.(jpe?g|png)\z/i)
      errors << "#{page} needs one absolute og:image under #{prefix}"
      next
    end
    image = File.join(site, url.delete_prefix(config.fetch("url")))
    errors << "#{page} has a missing or oversized image #{url}" unless File.file?(image) && File.size(image).between?(1, 9_999_999)
  end
  abort errors.join("\n") unless errors.empty?
  puts "Verified previews on #{pages.size} pages."
end
