/** how PlansOutro tells the doors (sections/PlansDoors) which one is being walked through; null puts them back */
type Fn = (i: number | null) => void;
let listener: Fn = () => {};

export const doors = {
  enter: (i: number | null) => listener(i),
  on(fn: Fn) {
    listener = fn;
    return () => {
      listener = () => {};
    };
  },
};
