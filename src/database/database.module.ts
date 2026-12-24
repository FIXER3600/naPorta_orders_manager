import { Injectable, Module, OnApplicationShutdown } from "@nestjs/common";
import { DataSource } from "typeorm";
import { database } from "./data-source";

@Injectable()
class CloseDatabase implements OnApplicationShutdown {
  constructor(private db: DataSource) { }
  async onApplicationShutdown() {
    if (this.db.isInitialized) await this.db.destroy();
  }
}

@Module({
  providers: [
    { provide: DataSource, useFactory: () => database().initialize() },
    CloseDatabase
  ],
  exports: [DataSource]
})
export class DatabaseModule { }
