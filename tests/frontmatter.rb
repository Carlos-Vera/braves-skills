# Every skill and agent needs frontmatter that is valid YAML, with a text name
# and description. An unquoted ": " inside a description breaks the YAML while
# still looking fine to a grep.
require "yaml"

root = File.expand_path("..", __dir__)
files = ARGV.empty? ? Dir["#{root}/skills/*/SKILL.md", "#{root}/agents/*.md"].sort : ARGV
abort "no skill or agent files found" if files.empty?

failed = files.reject do |file|
  begin
    front = File.read(file, encoding: "UTF-8")[/\A---\n(.*?)\n---\n/m, 1]
    raise "no frontmatter" unless front
    data = YAML.safe_load(front)
    raise "frontmatter is not a mapping" unless data.is_a?(Hash)
    %w[name description].each do |key|
      raise "#{key} is missing or not text" unless data[key].is_a?(String) && !data[key].strip.empty?
    end
    true
  rescue StandardError => e
    puts "FAIL #{file}: #{e.message}"
    false
  end
end

puts "#{files.size - failed.size} passed, #{failed.size} failed"
exit failed.empty?
