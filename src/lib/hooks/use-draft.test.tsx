import { beforeEach, describe, expect, it, vi } from "vitest";
import { useDraft } from "./use-draft";
import { installDom, mount } from "@/test/dom";

const onCommit = vi.fn();

const Field = ({ value }: { value: string }) => {
  const { current, change, commitEvents } = useDraft(value, onCommit);
  return (
    <div>
      <input onInput={(event) => change(event.currentTarget.value)} {...commitEvents} />
      <output>{current}</output>
    </div>
  );
};

const open = async (value = "a") => {
  const { container, update } = await mount(<Field value={value} />);
  return {
    input: container.find("input"),
    output: () => container.find("output").textContent,
    receive: (value: string) => update(<Field value={value} />),
  };
};

describe("useDraft", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    installDom();
  });

  it("shows every change and commits only the last one", async () => {
    const { input, output } = await open();
    expect(output()).toBe("a");

    for (const value of ["b", "c", "d"]) {
      await input.input(value);
      expect(output()).toBe(value);
    }
    expect(onCommit).not.toHaveBeenCalled();

    await input.change();
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("d");
  });

  it("commits a change and its release in the same tick", async () => {
    const { input } = await open();

    input.value = "b";
    input.dispatch("input");
    input.dispatch("change");

    expect(onCommit).toHaveBeenCalledExactlyOnceWith("b");
  });

  it.each(["keyup", "blur"])("waits for %s while a key is held down", async (end) => {
    const { input } = await open();

    for (const value of ["b", "c", "d"]) {
      input.dispatch("keydown");
      await input.input(value);
      await input.change();
    }
    expect(onCommit).not.toHaveBeenCalled();

    input.dispatch(end);
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("d");

    await input.input("e");
    await input.change();
    expect(onCommit).toHaveBeenLastCalledWith("e");
  });

  it("commits once although release, keyup and blur follow each other", async () => {
    const { input } = await open();

    await input.input("b");
    ["change", "keyup", "blur"].forEach((type) => input.dispatch(type));

    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it("commits nothing without a change", async () => {
    const { input } = await open();

    ["keydown", "change", "keyup", "blur"].forEach((type) => input.dispatch(type));

    expect(onCommit).not.toHaveBeenCalled();
  });

  it("follows the received value except while a change is not committed", async () => {
    const { input, output, receive } = await open();
    await receive("b");
    expect(output()).toBe("b");

    await input.input("c");
    await receive("d");
    expect(output()).toBe("c");

    await input.change();
    await receive("c");
    await receive("e");
    expect(output()).toBe("e");
  });
});
