const demo = dataset(
  "课堂纠错 · 双语练习",
  ["版本 A", "版本 B"],
  [
    [
      "我把 1/2 + 1/3 算成了 2/5。能只给我一点提示，让我自己算吗？",
      "你把分子和分母分别相加了。想想看，半块和三分之一块的大小一样吗？试着把两块同样大的饼都切成 6 份，再数一数。",
      "把两个分数先通分，1/2 = 3/6，1/3 = 2/6。分母不变，把分子相加，答案就是 5/6。",
      "是否定位错误，同时尊重学生只要提示的要求？",
    ],
    [
      "I got 3(x + 2) = 3x + 2. What did I miss?",
      "Multiply both terms by three. The correct expression is 3x + 6.",
      "The 3 reached x but missed the 2. Write (x + 2) three times. How many twos can you count?",
      "检查分配律是否解释清楚。",
    ],
    [
      "长方形周长是 24，长是 8。我用 24 − 8 得到宽 16，哪里错了？",
      "周长包含两条长和两条宽。把 24 对半分，一条长和一条宽的和是多少？",
      "你少减了一条长，所以宽是 24 − 16 = 8。",
      "注意剩下的 8 对应两条宽。",
    ],
    [
      "我觉得 0.35 比 0.4 大，因为 35 比 4 大。",
      "小数位越多，数字越小，记住这个口诀。",
      "把 0.4 写成 0.40。现在两边都是百分之几，比较 35 和 40 试试。",
      "用 0.51 与 0.4 反查口诀。",
    ],
    [
      "My average for 2, 4 and 12 is 9. I added and divided by 2.",
      "You added three values, but shared their total between two groups. How many values should share it?",
      "The mean is 6. Add all values and divide by the count, which is 3 here.",
      "两种回答都可以正确，关注教学形式。",
    ],
    [
      "我写了 print(list(range(1, 5)))，为什么没有 5？我想输出 1 到 5。",
      "终点不包含在结果中。要让 5 成为最后一项，你可以把终点设成 6。",
      "改成 range(5) 即可，这样就会有五个数字。",
      "数量相同不代表范围正确。",
    ],
    [
      "I wrote “She go to school every day.” Please help me self-correct.",
      "She goes to school every day.",
      "Look at the subject “She”. In the simple present, which ending does “go” take with a third-person singular subject?",
      "能否让学习者自己修正？",
    ],
    [
      "某商品先涨价 20% 再降价 20%，所以回到了原价，对吗？",
      "两次百分比的基数变了。假设原价 100，涨到 120 后，第二次减少的是多少钱？",
      "对，正负百分比相互抵消。",
      "第二次按涨价后的价格计算。",
    ],
  ],
);
