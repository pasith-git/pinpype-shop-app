import { ref } from "vue";

type MustHaveId<T extends object> = T & { name: string | number };

type NonUndefined<T> = {
  [K in keyof T]: Exclude<T[K], undefined>;
};

export function useRefRef<T extends object>(initialObject: MustHaveId<T>) {
  const state = ref({ ...initialObject });

  const reset = () => {
    state.value = { ...initialObject };
  };

  const update = <K extends keyof T>(key: K, value: T[K], verifyName?: string | number) => {
    if (verifyName && verifyName !== state.value["name"]) {
      return;
    }
    state.value[key] = value;
  };

  const nonUndefinedState = computed<NonUndefined<T>>(() => {
    return Object.fromEntries(
      Object.entries(state.value).filter(([_, value]) => value !== undefined),
    ) as NonUndefined<T>;
  });

  watch(state, (v) => {
    console.log(v);
  });

  return {
    nonUndefinedValue: nonUndefinedState,
    value: state,
    reset,
    update,
  };
}
