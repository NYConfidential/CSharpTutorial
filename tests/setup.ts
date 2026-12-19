import "@testing-library/jest-dom";

jest.mock("../src/config/baseUrl", () => ({
    baseUrl: "/",
}));
