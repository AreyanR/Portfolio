/**
 * Every word on the page is in this file, so this is the one to edit.
 *
 * [text](link) makes a link, **text** makes it bold, and {{text}} is a pink blank to fill in later.
 */

export const TITLE = "Balltoss Simulator";

export const PROBLEM = [
	"comma.ai hosted a robotics challenge called [Balltoss](https://blog.comma.ai/balltoss/), where participants write controller scripts to control three robot arms on a sloped playing field. The objective is to throw balls past a red line, with **significantly more points** awarded when multiple balls are across the line at the same time.",
	"During the contest, the arms broke **19 times in just six days**, each time requiring someone at comma to intervene and repair them.",
	"Comma acknowledged that the challenge [“needs to be more reliable to be sustainable”](https://blog.comma.ai/balltoss/) and is currently working on a sturdier version.",
];

export const IDEA = [
	"When I read about the challenge and how often the hardware broke, my intuition was, why not simulate it?",
	"Participants could **develop, test, and refine their controller scripts on their own computers** before ever using the real robot arms. They could experiment without worrying about damaging the hardware, run as many turns as they want, and never wait for an available time slot.",
	"Although a simulator can't guarantee that a controller script will behave perfectly in the real world, it could serve as a **layer of testing** before putting that code on the physical robots.",
];

export const BUILT = [
	"I built a simulator that recreates the original Balltoss environment, from the three robot arms and the sloped playing field to the overhead camera and scoring system.",
	"By recreating the API used by the real rig, I made it possible for participants to load their existing controller scripts directly into the simulator through a web interface, watch them run in real time, track their scores, and review replays without having to rewrite their control logic.",
];

export const TESTED = [
	"To evaluate how closely the simulator matched the real rig, I wanted to test a controller script that had already proven itself on the physical hardware. The contest winner, i-jared, made his [controller script](https://github.com/i-jared/balltoss-bot) publicly available, so I ran it in my simulator **without changing a single line of its code**.",
	"It successfully located balls through the camera feed, picked them up, passed them between the arms, and coordinated all three arms to get the balls across the scoring line together.",
	"On the real rig, its winning turn scored **943 points**. Across **24 full turns** in my simulator, it achieved a typical score of about **679 points** and a highest score of **1,324 points**. More importantly, in every turn, it successfully got **all three balls across the scoring line together** at least once.",
];

export const LIMITS = [
	"I reverse-engineered the simulator using comma's photos, videos, publicly available code, and measurements shared by the contest winner. Without direct access to the physical rig, there are limitations to how accurately I can replicate its behavior.",
	"For instance, 8 of the 24 simulated turns exceeded the controller script's best real-world score, suggesting that certain aspects of the simulated environment may be more forgiving than their real-world counterparts.",
];

export const CREDITS =
	"Real footage and photos by [comma.ai](https://blog.comma.ai/balltoss/). Winning controller script and rig measurements by [i-jared](https://github.com/i-jared/balltoss-bot). Arm model by [The Robot Studio](https://github.com/TheRobotStudio/SO-ARM100).";

export const NEXT = [
	"I'd like to test a wider range of controller scripts submitted during the contest and compare their simulated performance with their real-world results to better understand where the simulator accurately reflects the physical rig and where it needs improvement.",
];
