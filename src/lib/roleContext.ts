import { createContext, useContext } from 'react';
import type { Role } from './tokens';

export const RoleContext = createContext<Role>('Dispatcher');

export function useRole(): Role {
    return useContext(RoleContext);
}
