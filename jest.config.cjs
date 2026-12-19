module.exports = {
    testEnvironment: "jsdom",
    roots: ["<rootDir>/tests"],
    transform: {
        "^.+\\.tsx?$": [
            "ts-jest",
            {
                tsconfig: {
                    module: "CommonJS",
                    moduleResolution: "Node",
                    jsx: "react-jsx",
                    esModuleInterop: true,
                    isolatedModules: true,
                },
            },
        ],
    },
    setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
};
