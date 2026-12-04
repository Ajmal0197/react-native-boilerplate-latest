require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "VideoToolkit"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"] || "https://example.com/react-native-video-toolkit"
  s.license      = package["license"]
  s.authors      = package["author"] || "Project Contributors"

  s.platforms    = { :ios => min_ios_version_supported }
  s.source       = { :git => "https://example.com/react-native-video-toolkit.git", :tag => "#{s.version}" }

  s.source_files = "ios/**/*.{h,m,mm,cpp}"
  s.frameworks = "AVKit"
  s.private_header_files = "ios/**/*.h"


  install_modules_dependencies(s)
end
