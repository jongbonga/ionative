/**
 * A list of live objects that does not keep them alive. Used for registries that views add themselves to
 * (menus): a view nobody else references any more can be collected, and simply drops out of `values()`.
 */
export class WeakRegistry<T extends object> {
  private refs: WeakRef<T>[] = [];

  add(item: T): void {
    if (!this.values().includes(item)) this.refs.push(new WeakRef(item));
  }

  delete(item: T): void {
    this.refs = this.refs.filter((ref) => ref.deref() !== item);
  }

  /** The live items, oldest first. Collected ones are pruned. */
  values(): T[] {
    const live: T[] = [];
    this.refs = this.refs.filter((ref) => {
      const item = ref.deref();
      if (item) live.push(item);
      return !!item;
    });
    return live;
  }
}
