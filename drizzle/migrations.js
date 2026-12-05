// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_redundant_ozymandias.sql';
import m0001 from './0001_m0_expense_categories_index.sql';
import m0002 from './0002_lonely_chat.sql';
import m0003 from './0003_m1_catalog_indexes.sql';
import m0004 from './0004_m3_finance_indexes.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004
    }
  }
  