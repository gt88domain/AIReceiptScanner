import Foundation

enum ReceiptLibraryStore {
  private static let metadataName = "receipt.json"

  static func archive(captureId: String, metadata: String, input: String) throws {
    let root = try libraryDirectory()
    let receipt = try receiptDirectory(root: root, captureId: captureId)
    let manager = FileManager.default

    if manager.fileExists(atPath: receipt.path) {
      let existing = try read(receipt)
      guard existing["metadata"] == metadata, existing["originalUri"] != nil else {
        throw CocoaError(.fileWriteFileExists)
      }
      return
    }

    let source = try ReceiptDraftImageStore.managedInput(uri: input)
    let staging = root.appendingPathComponent(".staging-\(UUID().uuidString)", isDirectory: true)
    try manager.createDirectory(at: staging, withIntermediateDirectories: false)
    defer { try? manager.removeItem(at: staging) }

    let original = staging.appendingPathComponent("original").appendingPathExtension(source.pathExtension)
    let bytes = try Data(contentsOf: source)
    try bytes.write(to: original, options: [.atomic, .completeFileProtection])
    try Data(metadata.utf8).write(
      to: staging.appendingPathComponent(metadataName),
      options: [.atomic, .completeFileProtection]
    )
    try manager.moveItem(at: staging, to: receipt)
  }

  static func list() throws -> [String] {
    let folders = try FileManager.default.contentsOfDirectory(
      at: libraryDirectory(), includingPropertiesForKeys: nil, options: .skipsHiddenFiles
    )
    return try folders.filter { $0.lastPathComponent.hasPrefix("capture-") }.map { folder in
      try String(contentsOf: folder.appendingPathComponent(metadataName), encoding: .utf8)
    }
  }

  static func get(captureId: String) throws -> [String: String]? {
    let folder = try receiptDirectory(root: libraryDirectory(), captureId: captureId)
    guard FileManager.default.fileExists(atPath: folder.path) else { return nil }
    return try read(folder)
  }

  private static func read(_ folder: URL) throws -> [String: String] {
    var result = ["metadata": try String(contentsOf: folder.appendingPathComponent(metadataName), encoding: .utf8)]
    let files = try FileManager.default.contentsOfDirectory(
      at: folder, includingPropertiesForKeys: nil, options: .skipsHiddenFiles
    )
    result["originalUri"] = files.first { $0.lastPathComponent.hasPrefix("original.") }?.absoluteString
    return result
  }

  private static func receiptDirectory(root: URL, captureId: String) throws -> URL {
    guard captureId.range(of: #"^capture-[0-9]+-[a-z0-9]+$"#, options: .regularExpression) != nil else {
      throw CocoaError(.fileReadInvalidFileName)
    }
    return root.appendingPathComponent(captureId, isDirectory: true)
  }

  private static func libraryDirectory() throws -> URL {
    let base = try FileManager.default.url(
      for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true
    )
    var folder = base.appendingPathComponent("receipt-library", isDirectory: true)
    try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    var attributes = URLResourceValues()
    attributes.isExcludedFromBackup = true
    try folder.setResourceValues(attributes)
    return folder
  }
}
