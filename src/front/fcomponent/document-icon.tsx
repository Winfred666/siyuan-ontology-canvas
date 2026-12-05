import { createContext, useContext, type ComponentType } from "react";

export interface DocumentIconProps {
    icon?: string;
    size: number;
    className?: string;
}

export const DocumentIconRenderer = createContext<ComponentType<DocumentIconProps>>(() => null);

export function DocumentIcon(props: DocumentIconProps) {
    const Icon = useContext(DocumentIconRenderer);
    return <Icon {...props} />;
}
