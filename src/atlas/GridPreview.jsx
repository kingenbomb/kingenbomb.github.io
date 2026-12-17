import ShapeGrid from '../content/Backgrounds/ShapeGrid/ShapeGrid';
import { PRESETS } from '../demo/Backgrounds/presets/ShapeGrid';

export default function GridPreview() {
  return <ShapeGrid {...PRESETS.hive.look} lineColor="#44426d" cellSize={22} twinkle={0.8} intro={false} />;
}
