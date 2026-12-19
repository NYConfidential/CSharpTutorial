import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { z } from "zod";

import { baseUrl } from "../config/baseUrl";
import type { CanonicalNode, Manifest, TutorialDocument } from "../core/model";
import { configurationSchema, curriculumSchema, manifestSchema, parseTutorial } from "../core/schemas";

export const dataApi = createApi({
    reducerPath: "dataApi",
    baseQuery: fetchBaseQuery({ baseUrl: `${baseUrl}data/` }),
    keepUnusedDataFor: 300,
    endpoints: (builder) => ({
        curriculum: builder.query<
            {
                schemaVersion: 1;
                nodes: CanonicalNode[];
            },
            void
        >({
            query: () => "curriculum.json",
            transformResponse: (data: unknown) => curriculumSchema.parse(data),
        }),
        manifest: builder.query<Manifest, void>({
            query: () => "manifest.json",
            transformResponse: (data: unknown) => manifestSchema.parse(data),
        }),
        configuration: builder.query<z.infer<typeof configurationSchema>, void>({
            query: () => "configuration.json",
            transformResponse: (data: unknown) => configurationSchema.parse(data),
        }),
        document: builder.query<TutorialDocument, string>({
            query: (path) => path,
            transformResponse: (data: unknown) => parseTutorial(data),
        }),
    }),
});
export const { useCurriculumQuery, useManifestQuery, useConfigurationQuery, useDocumentQuery } = dataApi;
