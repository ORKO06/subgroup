export interface Stock {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  sector: string;
}

export interface SubGroup {
  id: string;
  name: string;
  stockIds: string[];
  subGroups: SubGroup[];
}

export interface Group {
  id: string;
  name: string;
  color: string;
  stockIds: string[];
  subGroups: SubGroup[];
}

export type DragMode = "import" | "organize";

export type DragItemType = "stock" | "subgroup";

export interface DragData {
  type: DragItemType;
  stockId?: string;
  subGroupId?: string;
  sourceGroupId?: string;
  sourceSubGroupId?: string;
  sourcePath?: string[];
}

export interface DropTarget {
  type: "group" | "subgroup";
  groupId: string;
  subGroupId?: string;
  path?: string[];
}
