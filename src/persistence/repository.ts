import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { type DBSchema,openDB } from "idb";

import type { Snapshot } from "../core/model";
import { parseSnapshot } from "../core/schemas";
/** Persistent JSON snapshots; Redux is runtime state, not the durable database. */
export interface SnapshotRepository {
    load(): Promise<Snapshot | null>;
    save(snapshot: Snapshot): Promise<void>;
}
interface TutorialDb extends DBSchema {
    snapshots: {
        key: string;
        value: string;
    };
}
const fileName = "tutorial-snapshot.json";
export class IndexedDbRepository implements SnapshotRepository {
    private readonly database = openDB<TutorialDb>("csharp-tutorial", 1, {
        upgrade(db) {
            db.createObjectStore("snapshots");
        },
    });
    async load(): Promise<Snapshot | null> {
        const value = await (await this.database).get("snapshots", "current");
        return value === undefined ? null : parseSnapshot(JSON.parse(value));
    }
    async save(snapshot: Snapshot): Promise<void> {
        await (await this.database).put("snapshots", JSON.stringify(snapshot), "current");
    }
}
export class AndroidFileRepository implements SnapshotRepository {
    async load(): Promise<Snapshot | null> {
        const files = await Filesystem.readdir({ path: "", directory: Directory.Data });
        if (!files.files.some((f) => f.name === fileName)) return null;

        const result = await Filesystem.readFile({
            path: fileName,
            directory: Directory.Data,
            encoding: Encoding.UTF8,
        });

        const raw = typeof result.data === "string" ? result.data : await result.data.text();
        return parseSnapshot(JSON.parse(raw));
    }
    async save(snapshot: Snapshot): Promise<void> {
        await Filesystem.writeFile({
            path: fileName,
            directory: Directory.Data,
            encoding: Encoding.UTF8,
            data: JSON.stringify(snapshot),
            recursive: true,
        });
    }
}
export function createRepository(): SnapshotRepository {
    return Capacitor.isNativePlatform() ? new AndroidFileRepository() : new IndexedDbRepository();
}
