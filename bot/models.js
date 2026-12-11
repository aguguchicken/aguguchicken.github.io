'use strict';

const stageModels = {
  gwen: {
    name: '小小格温',
    source: '../gwen/小小格温.glb',
    idle: 'Idle_Base',
    groups: [
      {
        title: '招呼与表情',
        actions: [
          ['打招呼', ['Greeting']],
          ['大笑', ['Laugh01']],
          ['轻笑', ['Laugh02']],
          ['开玩笑', ['PetChibiGwen_Base_joke.anm']],
        ],
      },
      {
        title: '舞步与移动',
        actions: [
          ['跳舞', ['Dance_In', 'Dance_Loop']],
          ['跑步', ['Run'], 3],
          ['跑步变式', ['Run01']],
          ['潜入再跃出', ['Dive_In', 'Dive_Out']],
        ],
      },
      {
        title: '技能与状态',
        actions: [
          ['施法', ['Cast_Animation']],
          ['连续施法', ['Cast_Cycle'], 3],
          ['受击', ['Damage_Hurt']],
          ['倒下', ['Death']],
          ['准备待机', ['Idle_In']],
          ['玩偶动作', ['PetChibiGwen_Base_Doll_IdleIn.anm']],
        ],
      },
    ],
  },
  ahri: {
    name: '阿狸',
    source: '../ahri/九尾妖狐.glb',
    idle: 'Idle1',
    groups: [
      {
        title: '表情与姿态',
        actions: [
          ['跳舞', ['Dance_In', 'Dance_Loop']],
          ['大笑', ['Laugh']],
          ['开玩笑', ['Joke_In', 'Joke_Loop']],
          ['挑衅', ['Taunt']],
          ['待机入场', ['Idle_In']],
          ['待机姿态二', ['Idle_Var2']],
          ['待机姿态三', ['Idle_var3']],
        ],
      },
      {
        title: '普攻与技能',
        actions: [
          ['普攻一', ['Attack1', 'Attack1_ToIdle']],
          ['普攻二', ['Attack2', 'Attack2_ToIdle']],
          ['暴击', ['Crit', 'Crit_ToIdle']],
          ['法球', ['Spell1', 'Spell1_ToIdle']],
          ['狐火', ['Spell2', 'Spell2_ToIdle']],
          ['向北魅惑', ['Spell3_North']],
          ['向东魅惑', ['Spell3_east']],
          ['向南魅惑', ['Spell3_south']],
          ['向西魅惑', ['Spell3_west']],
          ['灵魄突袭', ['Spell4', 'Spell4_Idle', 'Spell4_toIdle']],
          ['蓄力', ['Channel_Wndup', 'Channel']],
          ['大招收势', ['Ult_End']],
        ],
      },
      {
        title: '跑步与动作衔接',
        actions: [
          ['跑步', ['Run'], 3],
          ['疾跑', ['Idle_to_Run_Haste', 'Run_Haste', 'Run_Haste_toIdle']],
          ['家园卫士', ['Run_Homeguard'], 3],
          ['跑姿二', ['Run_Var1']],
          ['跑姿三', ['Run_Var2']],
          ['普攻一接跑步', ['Attack1_Torun']],
          ['普攻二接跑步', ['Attack2_Torun']],
          ['法球接跑步', ['Spell1_ToRun']],
          ['狐火接跑步', ['Spell2_ToRun']],
          ['突袭接跑步', ['Spell4_toRun']],
          ['大招后起跑', ['Ult_toRun']],
        ],
      },
      {
        title: '回城与状态',
        actions: [
          ['回城', ['Recall', 'Recall_Winddown']],
          ['眩晕', ['Stunned']],
          ['击飞', ['KnockUp']],
          ['倒下', ['Death']],
        ],
      },
    ],
  },
};
