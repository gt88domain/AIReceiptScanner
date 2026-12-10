Pod::Spec.new do |spec|
  spec.name = 'ReceiptVision'
  spec.version = '1.0.0'
  spec.summary = 'On-device receipt scanning using Apple Vision.'
  spec.homepage = 'https://github.com/gt88domain/AIReceiptScanner'
  spec.license = { :type => 'MIT' }
  spec.author = 'AIReceiptScanner'
  spec.platforms = { :ios => '16.4' }
  spec.swift_version = '5.9'
  spec.source = { :git => 'https://github.com/gt88domain/AIReceiptScanner.git' }
  spec.static_framework = true
  spec.dependency 'ExpoModulesCore'
  spec.frameworks = 'Vision', 'VisionKit', 'UIKit'
  spec.source_files = '**/*.swift'
  spec.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
