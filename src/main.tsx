import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { HashRouter } from "react-router-dom";
import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { Capacitor } from "@capacitor/core";
import { registerSW } from "virtual:pwa-register";
import { App } from "./app/App";
import { connectPersistence, makeStore, persistenceActions } from "./app/store";
import { createRepository } from "./persistence/repository";
import { initialSnapshot } from "./core/engine";
import "./styles.css";

const theme = createTheme({
    palette: {
        mode: "light",
        primary: { main: "#17365d" },
        success: { main: "#16803c" },
        background: { default: "#f7f9fc", paper: "#ffffff" },
    },
    typography: {
        fontFamily: '"Segoe UI", Roboto, Arial, sans-serif',
        fontSize: 14,
        button: { textTransform: "none", fontWeight: 600 },
    },
    shape: { borderRadius: 8 },
    components: { MuiButton: { defaultProps: { disableElevation: true } } },
});
async function bootstrap() {
    const repository = createRepository();
    let snapshot = initialSnapshot();
    let error = "";
    try {
        snapshot = (await repository.load()) ?? snapshot;
    } catch (e) {
        error = `Could not read saved progress. Automatic writes disabled to avoid overwriting recoverable data. Export any new progress manually. ${String(e)}`;
    }
    const store = makeStore(snapshot);
    const connection = error ? null : connectPersistence(store, repository);
    if (error) store.dispatch(persistenceActions.setStatus({ status: "disabled", message: error }));
    createRoot(document.getElementById("root")!).render(
        <StrictMode>
            <Provider store={store}>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <HashRouter>
                        <App
                            retrySave={() => {
                                void connection?.retry();
                            }}
                        />
                    </HashRouter>
                </ThemeProvider>
            </Provider>
        </StrictMode>,
    );
    if (import.meta.env.PROD && !Capacitor.isNativePlatform()) registerSW({ immediate: true });
}
void bootstrap().catch((e) => {
    const root = document.getElementById("root");
    if (root) root.textContent = `Application startup failed: ${String(e)}`;
});
