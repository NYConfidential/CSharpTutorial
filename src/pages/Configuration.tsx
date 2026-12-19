import { ComponentScope, useComponentPath } from "../core/diagnostics/ComponentPathContext";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

import {
    migration,
    sectionNumbers,
    validateConfiguration,
} from "../core/baseline/CSharp_Tutorial_Master";
import { useConfigurationQuery } from "../services/dataApi";
export function ConfigurationPage() {
    const componentPath = useComponentPath("ConfigurationPage");
    const { data, isError, isFetching, refetch } = useConfigurationQuery();
    const results = validateConfiguration();
    return (
        <ComponentScope name="ConfigurationPage">
        <Stack data-testid={"ConfigurationPage"} data-component-path={componentPath} gap={2}>
            <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6">Master configuration</Typography>
                <Typography variant="body2">
                    A037 authoritative migration baseline. All policies remain normative for
                    AI-generated tutorial material; the app renders stored JSON and does not claim
                    to validate technical explanations.
                </Typography>
                <Box sx={{ my: 2 }}>
                    <Typography fontWeight={600}>
                        Approved: {migration.approved.join(", ")}
                    </Typography>
                    <Typography color="text.secondary">
                        Unapproved: {migration.unapproved.join(", ")}
                    </Typography>
                </Box>
                <Alert severity={results.every((r) => r.passed) ? "success" : "error"}>
                    {results.filter((r) => r.passed).length}/{results.length} baseline model checks
                    passed in this runtime. This is not end-to-end UI validation.
                </Alert>
                {results.map((r) => (
                    <Typography
                        key={r.id}
                        variant="body2"
                        sx={{ my: 0.5 }}
                        color={r.passed ? "success.main" : "error.main"}
                    >
                        {r.passed ? "PASS" : "FAIL"} {r.id} — {r.detail}
                    </Typography>
                ))}
            </Paper>
            <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>
                    Complete original policy sections
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Editable source: src/core/baseline/CSharp_Tutorial_Master.ts. After an
                    authorized consolidation, regenerate the JSON projection using the validation
                    script. Do not maintain two divergent authorities.
                </Typography>
                {isFetching && <Typography>Loading configuration…</Typography>}
                {isError && (
                    <Alert
                        severity="error"
                        action={<Button data-testid={`ConfigurationPage.retry`} data-component-path={`${componentPath}.retry`} onClick={() => void refetch()}>Retry</Button>}
                    >
                        Configuration failed validation or could not be loaded.
                    </Alert>
                )}
                {data &&
                    sectionNumbers.map((i) => (
                        <Accordion key={i} disableGutters>
                            <AccordionSummary expandIcon={<span>⌄</span>}>
                                <Typography fontWeight={600}>
                                    §{i} —{" "}
                                    {data.policies[String(i)]
                                        .split("\n")[0]
                                        .split(":")[0]
                                        .slice(0, 100)}
                                </Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography
                                    sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                                >
                                    {data.policies[String(i)]}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                    ))}
            </Paper>
        </Stack>
        </ComponentScope>
    );
}
