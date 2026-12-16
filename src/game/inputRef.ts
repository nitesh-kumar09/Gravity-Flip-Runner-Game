import { InputState } from './types';

export const racingInput: InputState = {
  accelerate: false,
  brake: false,
  left: false,
  right: false,
  handbrake: false,
  nitro: false,
};

export function resetRacingInput(): void {
  racingInput.accelerate = false;
  racingInput.brake = false;
  racingInput.left = false;
  racingInput.right = false;
  racingInput.handbrake = false;
  racingInput.nitro = false;
}
