import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

export const statement = {
    ...defaultStatements,
    training: ["create", "share", "update", "delete"],
    booking: ["create", "share", "update", "delete"], // <-- Permissions available for created roles
} as const;

export const ac = createAccessControl(statement);

export const user = ac.newRole({
    booking: ["create"],
});

export const admin = ac.newRole({
    ...adminAc.statements,
    training: ["create", "update", "delete", "share"],
    booking: ["create", "update", "delete"],
    user: ["ban"],
});

export const agent = ac.newRole({
    training: ["update"],
    booking: ["update"],
}); 