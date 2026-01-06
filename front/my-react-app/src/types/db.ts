export interface DbInfo {
	dialect: string;
	host: string;
	port: string;
	user: string;
	password: string;
	database: string;
  }
  
  export interface ForeignKeyInfo {
	constraint_name: string | null;
	referred_table: string;
	referred_column: string | null;
  }
  
  export interface PhysicalColumn {
	name: string;
	type: string;
	nullable: boolean;
	pk: boolean;
	fk: boolean;
	fk_info?: ForeignKeyInfo | null;
	ai: boolean;
  }
  
  export interface LogicalColumn {
	name: string;
	comment: string;
	pk: boolean;
	fk: boolean;
	fk_info?: ForeignKeyInfo | null;
	table_comment: string;
  }
  
  export interface TableModel {
	physical: PhysicalColumn[];
	logical: LogicalColumn[];
  }
  
  export type TableSchemaResponse = Record<string, TableModel>;