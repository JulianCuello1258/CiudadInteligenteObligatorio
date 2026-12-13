// Simulaciones de módulos nativos que no existen en Node
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("@react-native-community/netinfo", () => require("@react-native-community/netinfo/jest/netinfo-mock.js"));

// expo-file-system: la copia de fotos de la cola (colaArchivos.ts) a una carpeta "documentos" simulada
jest.mock("expo-file-system", () => {
  const document = { uri: "file:///documentos/" };
  class File {
    constructor(a, b) {
      this.uri = b === undefined ? a : a.uri + b;
    }
    copy() {}
    get size() {
      return 300 * 1024;
    }
    delete() {}
    get exists() {
      return true;
    }
  }
  return { File, Paths: { document } };
});
