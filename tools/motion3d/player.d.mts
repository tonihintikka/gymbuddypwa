export interface Player {
  dispose(): void;
  duration: number;
  draw(phase:number): void;
}
export function mount(art:HTMLElement,id:string,fi:boolean,onFailure:()=>void): Player | undefined;
