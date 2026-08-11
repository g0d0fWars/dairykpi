type TableHost = {
  querySelector: (selector: string) => {
    clientWidth: number;
    scrollLeft: number;
    scrollWidth: number;
  } | null;
};

export function scrollTableToLatestColumn(tableHost: TableHost) {
  const holder = tableHost.querySelector(".tabulator-tableholder");

  if (!holder) {
    return false;
  }

  const maximumScrollLeft = holder.scrollWidth - holder.clientWidth;
  if (maximumScrollLeft <= 0) {
    return false;
  }

  holder.scrollLeft = holder.scrollWidth;
  return holder.scrollLeft >= maximumScrollLeft - 1;
}
