export class CalendarSVG {
  static generate(dates: string[], year: number = new Date().getFullYear()): string {
    const activeDates = new Set(dates);
    const cellSize = 10;
    const cellGap = 2;
    const weekWidth = cellSize + cellGap;

    // Unused for now, but good for future labels
    // const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    // const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let svgContent = '';

    // Calculate start day of year
    const startDate = new Date(year, 0, 1);
    const startDay = startDate.getDay(); // 0-6

    // We need 53 weeks usually
    for (let week = 0; week < 53; week++) {
      for (let day = 0; day < 7; day++) {
        // Calculate date for this cell
        const dayOfYear = (week * 7) + day - startDay;
        const currentDate = new Date(year, 0, 1 + dayOfYear);

        // Check if date is within the year
        if (currentDate.getFullYear() !== year) continue;

        const dateStr = currentDate.toISOString().split('T')[0];
        const isActive = activeDates.has(dateStr);
        const color = isActive ? '#216e39' : '#ebedf0'; // GitHub colors

        const x = week * weekWidth;
        const y = day * weekWidth; // reuse width for height

        svgContent += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${color}" data-date="${dateStr}" rx="2" ry="2"><title>${dateStr}</title></rect>`;
      }
    }

    const width = 53 * weekWidth;
    const height = 7 * weekWidth;

    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${svgContent}</svg>`;
  }
}
