Pod::Spec.new do |s|
  s.name = 'PinKdf'
  s.version = '1.0.0'
  s.summary = 'Derivasi pemeriksa PIN melalui CommonCrypto.'
  s.author = 'Ramadhan797'
  s.homepage = 'https://github.com/Ramadhan797/personal-finance'
  s.source = { :git => 'https://github.com/Ramadhan797/personal-finance.git' }
  s.license = { :type => 'Unspecified' }
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
end
