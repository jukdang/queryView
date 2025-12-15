export interface DbInfo {
	dialect: string;
	host: string;
	port: string;
	user: string;
	password: string;
	database: string;
  }
  
  export interface PhysicalColumn {
	name: string;
	type: string;
	nullable: boolean;
	pk: boolean;
	fk: boolean;
	ai: boolean;
  }
  
  export interface LogicalColumn {
	name: string;
	comment: string;
	pk: boolean;
	fk: boolean;
	table_comment: string;
  }
  
  export interface TableModel {
	physical: PhysicalColumn[];
	logical: LogicalColumn[];
  }
  
  export type TableSchemaResponse = Record<string, TableModel>;