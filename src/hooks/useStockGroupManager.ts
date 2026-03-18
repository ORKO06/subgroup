import { useState, useCallback, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Stock, Group, SubGroup } from "../types";
import { SEED_STOCKS, GROUP_COLORS, SEED_GROUPS } from "../data/stocks";
import { useLocalStorage } from "./useLocalStorage";
import {
  collectAllStockIds,
  removeStockFromSubGroups,
  removeSubGroupFromTree,
  addSubGroupToPath,
  addStockToSubGroupPath,
  renameSubGroupInTree,
} from "../utils/groupTree";

export function useStockGroupManager() {
  const [stocks] = useState<Stock[]>(SEED_STOCKS);
  const [groups, setGroups] = useLocalStorage<Group[]>(
    "sgm-groups",
    SEED_GROUPS
  );
  const [selectedGroupId, setSelectedGroupId] = useLocalStorage<string | null>(
    "sgm-selected-group",
    SEED_GROUPS[0]?.id ?? null
  );

  const stockGroupMap = useMemo(() => {
    const map = new Map<string, { groupId: string; groupName: string }[]>();
    for (const stock of stocks) {
      map.set(stock.id, []);
    }
    for (const group of groups) {
      const allIds = collectAllStockIds(group);
      for (const stockId of allIds) {
        const existing = map.get(stockId) || [];
        if (!existing.some((e) => e.groupId === group.id)) {
          existing.push({ groupId: group.id, groupName: group.name });
          map.set(stockId, existing);
        }
      }
    }
    return map;
  }, [stocks, groups]);

  const selectedGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) ?? null,
    [groups, selectedGroupId]
  );

  const createGroup = useCallback(
    (name: string) => {
      const newGroup: Group = {
        id: uuidv4(),
        name,
        color: GROUP_COLORS[groups.length % GROUP_COLORS.length],
        stockIds: [],
        subGroups: [],
      };
      setGroups((prev) => [...prev, newGroup]);
      setSelectedGroupId(newGroup.id);
    },
    [groups.length]
  );

  const deleteGroup = useCallback((groupId: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    setSelectedGroupId((prev) => (prev === groupId ? null : prev));
  }, []);

  const renameGroup = useCallback((groupId: string, newName: string) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, name: newName } : g))
    );
  }, []);

  const createSubGroup = useCallback(
    (groupId: string, name: string, parentPath: string[] = []) => {
      const newSub: SubGroup = {
        id: uuidv4(),
        name,
        stockIds: [],
        subGroups: [],
      };
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          if (parentPath.length === 0)
            return { ...g, subGroups: [...g.subGroups, newSub] };
          return {
            ...g,
            subGroups: addSubGroupToPath(g.subGroups, parentPath, newSub),
          };
        })
      );
    },
    []
  );

  const deleteSubGroup = useCallback((groupId: string, subGroupId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const { result } = removeSubGroupFromTree(g.subGroups, subGroupId);
        return { ...g, subGroups: result };
      })
    );
  }, []);

  const renameSubGroup = useCallback(
    (groupId: string, subGroupId: string, newName: string) => {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          return {
            ...g,
            subGroups: renameSubGroupInTree(g.subGroups, subGroupId, newName),
          };
        })
      );
    },
    []
  );

  const isStockInGroup = useCallback(
    (stockId: string, groupId: string): boolean => {
      const group = groups.find((g) => g.id === groupId);
      if (!group) return false;
      return collectAllStockIds(group).includes(stockId);
    },
    [groups]
  );

  const addStockToGroup = useCallback(
    (stockId: string, groupId: string, subGroupPath?: string[]) => {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          if (collectAllStockIds(g).includes(stockId)) return g;
          if (!subGroupPath || subGroupPath.length === 0) {
            return { ...g, stockIds: [...g.stockIds, stockId] };
          }
          return {
            ...g,
            subGroups: addStockToSubGroupPath(
              g.subGroups,
              subGroupPath,
              stockId
            ),
          };
        })
      );
    },
    []
  );

  const removeStockFromGroup = useCallback(
    (stockId: string, groupId: string) => {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          return {
            ...g,
            stockIds: g.stockIds.filter((id) => id !== stockId),
            subGroups: removeStockFromSubGroups(g.subGroups, stockId),
          };
        })
      );
    },
    []
  );

  const moveStockWithinGroup = useCallback(
    (stockId: string, groupId: string, targetSubGroupPath?: string[]) => {
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          const cleaned: Group = {
            ...g,
            stockIds: g.stockIds.filter((id) => id !== stockId),
            subGroups: removeStockFromSubGroups(g.subGroups, stockId),
          };
          if (!targetSubGroupPath || targetSubGroupPath.length === 0) {
            return { ...cleaned, stockIds: [...cleaned.stockIds, stockId] };
          }
          return {
            ...cleaned,
            subGroups: addStockToSubGroupPath(
              cleaned.subGroups,
              targetSubGroupPath,
              stockId
            ),
          };
        })
      );
    },
    []
  );

  const resetToDefaults = useCallback(() => {
    setGroups(SEED_GROUPS);
    setSelectedGroupId(SEED_GROUPS[0]?.id ?? null);
  }, []);

  return {
    stocks,
    groups,
    selectedGroup,
    selectedGroupId,
    stockGroupMap,
    setSelectedGroupId,
    createGroup,
    deleteGroup,
    renameGroup,
    createSubGroup,
    deleteSubGroup,
    renameSubGroup,
    isStockInGroup,
    addStockToGroup,
    removeStockFromGroup,
    moveStockWithinGroup,
    resetToDefaults,
  };
}
