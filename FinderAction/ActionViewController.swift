import Cocoa
import UniformTypeIdentifiers

final class ActionViewController: NSViewController {
    override func viewDidAppear() {
        super.viewDidAppear()
        openSelectedItem()
    }

    private func openSelectedItem() {
        guard
            let extensionItem = extensionContext?.inputItems.first as? NSExtensionItem,
            let provider = extensionItem.attachments?.first,
            provider.hasItemConformingToTypeIdentifier(UTType.fileURL.identifier)
        else {
            finish(with: NSError(domain: "GuiaDoMacFinderAction", code: 1, userInfo: [NSLocalizedDescriptionKey: "Nenhum arquivo foi selecionado."]))
            return
        }

        provider.loadItem(forTypeIdentifier: UTType.fileURL.identifier, options: nil) { [weak self] item, error in
            DispatchQueue.main.async {
                if let error {
                    self?.finish(with: error)
                    return
                }

                let selectedURL: URL?
                if let url = item as? URL {
                    selectedURL = url
                } else if let urlString = item as? String {
                    selectedURL = URL(string: urlString)
                } else if let data = item as? Data {
                    selectedURL = URL(dataRepresentation: data, relativeTo: nil)
                } else {
                    selectedURL = nil
                }

                guard let selectedURL, selectedURL.isFileURL else {
                    self?.finish(with: NSError(domain: "GuiaDoMacFinderAction", code: 2, userInfo: [NSLocalizedDescriptionKey: "Não consegui identificar o arquivo selecionado."]))
                    return
                }

                var components = URLComponents(string: "http://127.0.0.1:3000/")
                components?.queryItems = [URLQueryItem(name: "path", value: selectedURL.path)]
                guard let guideURL = components?.url else {
                    self?.finish(with: NSError(domain: "GuiaDoMacFinderAction", code: 3, userInfo: [NSLocalizedDescriptionKey: "Não consegui abrir o Guia do Mac."]))
                    return
                }

                guard NSWorkspace.shared.open(guideURL) else {
                    self?.finish(with: NSError(domain: "GuiaDoMacFinderAction", code: 4, userInfo: [NSLocalizedDescriptionKey: "Não consegui abrir http://localhost:3000. Inicie o Guia do Mac e tente novamente."]))
                    return
                }
                self?.finish()
            }
        }
    }

    private func finish(with error: Error? = nil) {
        if let error {
            extensionContext?.cancelRequest(withError: error)
        } else {
            extensionContext?.completeRequest(returningItems: nil)
        }
    }
}
