export class TargetTime {
  private constructor(private readonly value: Date) {}

  static fromString(time: string): TargetTime {
    // HH:mm形式のみを許可する正規表現
    const timeRegex = /^([0-1][0-9]|2[0-3]):([0-5][0-9])$/;
    if (!timeRegex.test(time)) {
      throw new Error("Invalid time format. Please use HH:mm format (24-hour).");
    }

    const [hours, minutes] = time.split(":").map(Number);
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
    if (target <= now) {
      target.setDate(target.getDate() + 1);
    }
    return new TargetTime(target);
  }

  toDuration(): number {
    return Math.ceil((this.value.getTime() - Date.now()) / 1000);
  }
}
