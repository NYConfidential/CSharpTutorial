import { Checkbox } from "@mui/material";

import { hierarchy } from "../core/baseline/CSharp_Tutorial_Master";
import { useComponentPath } from "../core/diagnostics/ComponentPathContext";
export function BookmarkControl({
    id,
    checked,
    onChange,
    readOnly = false,
}: {
    id: string;
    checked: boolean;
    onChange?: (checked: boolean) => void;
    readOnly?: boolean;
}) {
    const componentPath = useComponentPath("BookmarkControl");
    return (
        <Checkbox data-testid={`BookmarkControl.${id}`} data-component-path={componentPath}
            size="small"
            checked={checked}
            disabled={readOnly}
            onChange={(_, value) => onChange?.(value)}
            slotProps={{ input: { "aria-label": `Bookmark ${id}` } }}
            sx={{
                p: 0.5,
                "&.Mui-checked": { color: hierarchy.Section.color },
                "&.Mui-disabled": { color: checked ? "#333" : "#999" },
            }}
            icon={<span className="bookmark-circle" />}
            checkedIcon={<span className="bookmark-circle checked">✓</span>}
        />
    );
}
