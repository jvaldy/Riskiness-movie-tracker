export class ChromeBrowser {
  constructor(chromeApi = globalThis.chrome, windowRef = globalThis.window) {
    this.chromeApi = chromeApi;
    this.windowRef = windowRef;
  }

  async open(url) {
    await this.chromeApi.tabs.create({ url });
    this.windowRef.close();
  }
}
