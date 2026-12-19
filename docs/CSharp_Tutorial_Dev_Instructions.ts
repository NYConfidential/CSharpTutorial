// C# Tutorial Dev — Product Requirements

export const developmentInstructions = {
    project: {
        name: "C# Tutorial Dev",
        objective: "Complete, production-quality C# and .NET tutorial application",
    },

    content: {
        master: "src/core/baseline/CSharp_Tutorial_Master.ts",
        curriculum: "src/core/baseline/CSharp_NET_Course.ts",
        language: "English",
        audience: "Senior, Lead and Principal Software Engineers",
        technicalDepth: "Comprehensive",
        csharpVersion: 14,
        dotnetVersion: 10,
    },

    userInterface: {
        specification: "src/core/baseline/CSharp_Tutorial_Master.ts",
        responsive: true,
        portraitFirst: true,
        preferredTheme: "light",
    },
} as const;

export type DevelopmentInstructions =
    typeof developmentInstructions;

export default developmentInstructions;
