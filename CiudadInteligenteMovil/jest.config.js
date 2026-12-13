// Tests automáticos con jest-expo (el preset que usa el ejemplo de mapas de la clase 10)
module.exports = {
  preset: "jest-expo",
  setupFiles: ["./jest.setup.js"],
  testMatch: ["**/__tests__/**/*.test.ts?(x)"],
};
