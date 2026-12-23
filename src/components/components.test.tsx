import { beforeEach, describe, expect, it, vi } from "vitest";
import * as icons from "./icons";
import { GithubIcon } from "./icons/github";
import { Button } from "./ui/button";
import { RadioCard } from "./ui/radio-card";
import { SettingsSection } from "./ui/settings-section";
import { Switch } from "./ui/switch";
import { VolumeControl } from "./ui/volume-control";
import { installDom, mount } from "@/test/dom";

beforeEach(() => {
  installDom();
});

describe("icons", () => {
  it.each(Object.entries(icons))("draws %s", async (name, Icon) => {
    const { container } = await mount(<Icon />);
    const svg = container.find("svg");
    const kebabName = name.replace(/([a-z])([A-Z0-9])/g, "$1-$2").toLowerCase();

    expect(svg.className).toBe(`lucide lucide-${kebabName}`);
    expect(svg.getAttribute("stroke-width")).toBe("2");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.childNodes.length).toBeGreaterThan(0);
  });

  it("draws the GitHub icon", async () => {
    const { container } = await mount(<GithubIcon />);

    expect(container.findAll("svg path")).toHaveLength(2);
  });
});

describe("Button", () => {
  it("is a primary button that does not submit forms by default", async () => {
    const { container } = await mount(<Button>Save</Button>);
    const button = container.find("button");

    expect(button.className).toBe("button button--primary");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.textContent).toBe("Save");
  });

  it("combines the variant, the size and the given class", async () => {
    const { container } = await mount(<Button variant="ghost" size="icon" className="extra" title="Close" />);
    const button = container.find("button");

    expect(button.className).toBe("button button--ghost button--icon extra");
    expect(button.getAttribute("title")).toBe("Close");
  });

  it("calls onClick unless it is disabled", async () => {
    const onClick = vi.fn();
    const { container, update } = await mount(<Button onClick={onClick} />);

    await container.find("button").click();
    expect(onClick).toHaveBeenCalledTimes(1);

    await update(<Button onClick={onClick} disabled />);
    await container.find("button").click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Switch", () => {
  it.each([true, false])("asks for the opposite when checked is %s", async (checked) => {
    const onCheckedChange = vi.fn();
    const { container } = await mount(<Switch id="theme" checked={checked} onCheckedChange={onCheckedChange} />);
    const button = container.find("#theme");

    expect(button.getAttribute("role")).toBe("switch");
    expect(button.getAttribute("aria-checked")).toBe(String(checked));

    await button.click();
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(!checked);
  });
});

describe("RadioCard", () => {
  const props = { name: "sound", id: "piano", value: "Piano", title: "Piano sound", icon: icons.Bell };

  it("links the label to the radio button and reports the selection", async () => {
    const onSelect = vi.fn();
    const { container } = await mount(<RadioCard {...props} isSelected={false} onSelect={onSelect} />);
    const radio = container.find("input");

    expect(container.find("label").htmlFor).toBe("piano");
    expect(radio.id).toBe("piano");
    expect(radio.getAttribute("name")).toBe("sound");
    expect(radio.checked).toBe(false);
    expect(container.findAll(".selected-dot")).toHaveLength(0);
    expect(container.findAll(".note")).toHaveLength(0);

    radio.dispatch("change");
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("shows the selection, the description and the disabled state", async () => {
    const { container } = await mount(
      <RadioCard {...props} isSelected onSelect={vi.fn()} description="Soft" disabled />,
    );

    expect(container.find("input").checked).toBe(true);
    expect(container.find("input").disabled).toBe(true);
    expect(container.findAll(".selected-dot")).toHaveLength(1);
    expect(container.find(".note").textContent).toBe("Soft");
  });
});

describe("SettingsSection", () => {
  it("shows the title and the content under the link target", async () => {
    const { container } = await mount(
      <SettingsSection id="general" icon={icons.Settings2} title="General">
        <p>Content</p>
      </SettingsSection>,
    );

    expect(container.find("#general h2").textContent).toBe("General");
    expect(container.find("#general p").textContent).toBe("Content");
  });
});

describe("VolumeControl", () => {
  const props = { value: 0.5, onValueChange: vi.fn(), onValueCommit: vi.fn(), label: "Volume" };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    [0, "0%"],
    [0.29, "29%"],
    [0.295, "30%"],
    [1, "100%"],
  ])("shows the volume %f as %s", async (value, expected) => {
    const { container } = await mount(<VolumeControl {...props} value={value} />);
    const slider = container.find("input");

    expect(container.find("output").textContent).toBe(expected);
    expect(slider.value).toBe(expected.slice(0, -1));
    expect(slider.style["--fill"]).toBe(expected);
    expect(slider.getAttribute("aria-label")).toBe("Volume");
  });

  it.each([
    ["0", 0],
    ["57", 0.57],
    ["100", 1],
  ])("reports the slider position %s as %f", async (position, expected) => {
    const { container } = await mount(<VolumeControl {...props} />);

    await container.find("input").input(position);

    expect(props.onValueChange).toHaveBeenCalledExactlyOnceWith(expected);
  });

  it("commits only the last value of a drag", async () => {
    const { container } = await mount(<VolumeControl {...props} />);
    const slider = container.find("input");

    for (const position of ["60", "100", "0", "20"]) {
      await slider.input(position);
    }
    expect(props.onValueCommit).not.toHaveBeenCalled();

    await slider.change();
    expect(props.onValueCommit).toHaveBeenCalledExactlyOnceWith(0.2);
  });

  it.each(["keyup", "blur"])("commits once on %s when a key was held down", async (end) => {
    const { container } = await mount(<VolumeControl {...props} />);
    const slider = container.find("input");

    slider.dispatch("keydown");
    for (const position of ["51", "52", "53"]) {
      slider.dispatch("keydown");
      await slider.input(position);
      await slider.change();
    }
    expect(props.onValueCommit).not.toHaveBeenCalled();

    slider.dispatch(end);
    expect(props.onValueCommit).toHaveBeenCalledExactlyOnceWith(0.53);

    await slider.input("70");
    await slider.change();
    expect(props.onValueCommit).toHaveBeenLastCalledWith(0.7);
  });

  it("commits nothing when the value did not change", async () => {
    const { container } = await mount(<VolumeControl {...props} />);

    ["keydown", "keyup", "blur"].forEach((type) => container.find("input").dispatch(type));

    expect(props.onValueCommit).not.toHaveBeenCalled();
  });

  it("can be disabled", async () => {
    const { container } = await mount(<VolumeControl {...props} disabled />);

    expect(container.find("input").disabled).toBe(true);
  });
});
