import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CollisionService {
  isColliding(rect1: {x: number; y: number; width: number; height: number}, 
                      rect2: {x: number; y: number; width: number; height: number}): boolean {
      return rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y;
    }
  
  checkCollision(
    object: {x: number; y: number; width: number; height: number},
    obstacles: {x: number; y: number;  width: number; height: number}[],
    enemies: {x: number; y: number;}[],
    
  ): boolean {
    // Check collision with obstacles
    const obstacleCollision = obstacles.some(obs => {
      return this.isColliding(object, obs)
    });

       // Check collision with enemies
    const enemyCollision = enemies.some(enemy => {
      return object.x < enemy.x + 40 &&
             object.x + object.width > enemy.x &&
             object.y < enemy.y + 40 &&
             object.y + object.height > enemy.y;
    });

    return obstacleCollision || enemyCollision;
  }

  checkCollisionWithObstacles(
    object: {x: number; y: number; width: number; height: number},
    obstacles: {x: number; y: number; width: number; height: number}[]
  ): boolean {
    return obstacles.some(obs => {
      return this.isColliding(object, obs);
    });
  }

  checkCollisionWithEnemies(
    object: {x: number; y: number; width: number; height: number},
    enemies: {x: number; y: number; width: number; height: number}[]
  ): boolean {
    return enemies.some(enemy => {
      const enemyBox = {x: enemy.x, y: enemy.y, width: enemy.width || 40, height: enemy.height || 40};
      return this.isColliding(object, enemyBox);
    });
  }
}
