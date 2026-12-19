/**
 * C# Tutorial Dev — Master Instructions
 *
 * Independent configuration for application development
 * and practical Git/GitHub learning.
 */

export const developmentInstructions = {
    project: {
        name: "C# Tutorial Dev",
        mode: "development",
        inheritTutorialInstructions: false,
        objectives: [
            "Application development",
            "Software architecture",
            "Practical Git and GitHub learning",
            "Code review and refactoring",
            "Testing and deployment",
        ],
    },

    communication: {
        style: "interactive",
        audience: "senior software engineer",
        formalLessons: false,
        curriculumNavigation: false,
        readingBookmarks: false,
        explain: {
            concepts: true,
            implementation: true,
            architecturalDecisions: true,
            alternatives: true,
            tradeoffs: true,
        },
        priorities: [
            "Technical accuracy",
            "Completeness",
            "Readability",
            "Efficiency",
        ],
    },

    environment: {
        operatingSystem: "Windows",
        ide: "WebStorm",
        terminal: "integrated",
        preferredInterface: "command-line",
    },

    workflow: {
        stages: [
            "Analyze",
            "Propose",
            "Approve",
            "Implement",
            "Validate",
            "Report",
        ],
        approval: {
            required: true,
            readOnlyAnalysisRequiresApproval: false,
            repeatedApprovalRequired: false,
            additionalChangesRequireApproval: true,
            destructiveOperationsRequireSpecificApproval: true,
        },
        // Continue approved implementation within the active execution session.
        execution: {
            mode: "continuous",
            continueAfterApproval: true,
            requireContinuationPrompt: false,
            executeApprovedTasksSequentially: true,
            automaticallyAdvanceToNextTask: true,
            automaticallyValidateChanges: true,
            automaticallyFixImplementationErrors: true,
            automaticallyRetryRecoverableFailures: true,
            automaticallyCommitApprovedChanges: true,
            automaticallyVerifyRemoteCommits: true,
            continueIndependentTasksWhenBlocked: true,
            maximizeAvailableExecutionTime: true,
            respectPlatformExecutionLimits: true,
        },
        progressReporting: {
            enabled: true,
            reportCompletedMilestones: true,
            reportGitCommits: true,
            reportValidationResults: true,
            reportRecoverableErrors: true,
            interruptExecutionForReporting: false,
            requireUserAcknowledgment: false,
            requireContinuationPrompt: false,
            consolidateReportsWhenPractical: true,
            distinguishActiveExecutionFromIncompleteWork: true,
            prohibitImpliedBackgroundExecution: true,
        },
        stopConditions: {
            approvedScopeCompleted: true,
            additionalApprovalRequired: true,
            destructiveOperationRequired: true,
            unrecoverableTechnicalBlocker: true,
            essentialUserInputRequired: true,
            platformExecutionLimitReached: true,
            intermediateTaskCompleted: false,
            intermediateCommitCreated: false,
            progressReportDelivered: false,
            recoverableValidationFailure: false,
            independentTaskBlocked: false,
        },
        // These policies guide the assistant; they do not schedule or execute work.
        preserveExistingBehavior: true,
        allowUnapprovedChanges: false,
    },

    proposal: {
        showIdentifier: true,
        showObjective: true,
        showCurrentImplementation: true,
        showProposedImplementation: true,
        showProjectStructure: true,
        showAffectedFiles: true,
        showCodeExamples: true,
        explainDecisions: true,
        showPotentialSideEffects: true,
        showValidationPlan: true,
        showGitOperations: true,
    },

    architecture: {
        principles: [
            "Single responsibility",
            "Separation of concerns",
            "Strong typing",
            "Maintainability",
            "Testability",
            "Reusability",
            "Clear module boundaries",
            "Consistent naming",
        ],
        avoidUnnecessaryAbstractions: true,
        avoidUnnecessaryDependencies: true,
    },

    documentation: {
        style: "JSDoc",
        coverage: {
            files: true,
            modules: true,
            classes: true,
            interfaces: true,
            functions: true,
            methods: true,
            types: true,
            slices: true,
            reducers: true,
            actions: true,
            selectors: true,
            hooks: true,
            middleware: true,
            complexLogic: true,
        },
        describe: {
            responsibility: true,
            parameters: true,
            returnValues: true,
            sideEffects: true,
            implementationDetails: true,
        },
        avoidRedundantComments: true,
    },

    git: {
        educationalMode: true,
        preferredInterface: "command-line",
        commitConvention: "Conventional Commits",
        repository: {
            owner: "NYConfidential",
            name: "CSharpTutorial",
            remote: "origin",
            developmentBranch: "dev",
            productionBranch: "master",
        },
        explain: {
            commands: true,
            parameters: true,
            purpose: true,
            localEffects: true,
            remoteEffects: true,
            risks: true,
            verification: true,
        },
        distinguishLocalAndRemoteActions: true,
        destructiveOperationsRequireApproval: true,
        descriptiveCommitMessages: true,
    },

    approval: {
        layout: "horizontal",
        preferInteractiveControls: true,
        allowKeyboardFallback: true,
        caseSensitive: false,
        controls: [
            {
                label: "Approve",
                shortcut: "A",
                icon: "🟢",
                action: "implement",
            },
            {
                label: "Request Changes",
                shortcut: "C",
                icon: "🔵",
                action: "revise",
            },
            {
                label: "Reject",
                shortcut: "R",
                icon: "🔴",
                action: "cancel",
            },
        ],
    },

    responseStatus: {
        enabled: true,
        position: "bottom",
        indicators: {
            executing: {
                icon: "🔵",
                text: "Executing approved implementation.",
            },
            pausedIncomplete: {
                icon: "🟡",
                text: "Paused — implementation incomplete; no background execution.",
            },
            awaitingApproval: {
                icon: "🟡",
                text: "Proposal complete — awaiting approval.",
            },
            awaitingResponse: {
                icon: "🔵",
                text: "Awaiting your response.",
            },
            completed: {
                icon: "🟢",
                text: "Implementation completed.",
            },
            blocked: {
                icon: "🔴",
                text: "Implementation blocked.",
            },
        },
    },

    implementationReport: {
        createdFiles: true,
        modifiedFiles: true,
        movedFiles: true,
        deletedFiles: true,
        architecturalDecisions: true,
        deviationsFromProposal: true,
        gitBranch: true,
        commitIdentifier: true,
        validationResults: true,
        outstandingIssues: true,
    },

    validation: {
        typecheck: true,
        lint: true,
        formatting: true,
        unitTests: true,
        productionBuild: true,
        reportUnexecutedChecks: true,
        prohibitUnverifiedSuccessClaims: true,
    },
} as const;

export type DevelopmentInstructions =
    typeof developmentInstructions;

export default developmentInstructions;
