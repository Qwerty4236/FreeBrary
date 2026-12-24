import { animate,eases } from "animejs";

export function transitions(div) {

    function drop() {
        return animate(div, {
            height: ["0vh", "100vh"],
            duration: 800,
            ease: eases.inOut(3)
        });
    }

    function up() {
        return animate(div, {
            height: ["100vh", "0vh"],
            duration: 800,
            ease: eases.inOut(3)
        });
    }

    return { drop, up };
}