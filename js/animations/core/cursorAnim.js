import { animate } from "animejs";

export function moveCursor(cursor, x, y) {
    animate(cursor, {
        left: x,
        top: y,
        duration: 200,
        ease: "outQuad"
    });
}

export function downCursor(cursor){
  animate(cursor,{
      scale: .5,
      duration: 200,
    }
  );
}

export function upCursor(cursor){
  animate(cursor,{
    scale: 1,
    duration: 200,
  });
}